# 别再写 `err == gorm.ErrRecordNotFound` 了：Go 错误包装与判等的最佳实践

在日常使用 Go 和 GORM 开发业务接口时，判断“记录是否存在”是一个高频操作。很多同学在写代码时，会下意识地写出这样的判等逻辑：

```go
if err == gorm.ErrRecordNotFound {
    // 返回 404 或执行创建逻辑
}
```

在简单的 Demo 或单层函数里，这段代码看似工作正常。但一旦进入分层架构（Repository → Service → Controller），这个写法就会变成一个非常隐蔽的线上 Bug：**明明数据库里没有这条记录，接口却没有返回 404，而是直接报了 500 内部错误。**

本文将结合 Go 的错误包装机制，拆解为什么推荐用 `errors.Is(err, gorm.ErrRecordNotFound)` 而不是直接 `==`，以及工程中该如何正确地包装和传递错误。

------

## 一、为什么 `err == gorm.ErrRecordNotFound` 会失效？

自 Go 1.13 引入**错误包装（Error Wrapping）**机制后，为了方便排查线上问题，开发者通常会在函数向上返回错误时，使用 `fmt.Errorf` 附加一层上下文信息。

看下面这个常见的分层示例：

```go
// Repository 层
func GetUserByID(ctx context.Context, db *gorm.DB, id int64) (*User, error) {
    user, err := gorm.G[User](db).Where("id = ?", id).First(ctx)
    if err != nil {
        // 附加上下文并包装原始错误
        return nil, fmt.Errorf("get user %d failed: %w", id, err)
    }
    return &user, nil
}

// Service / Handler 层
func HandleGetUser(ctx context.Context, db *gorm.DB, id int64) {
    user, err := GetUserByID(ctx, db, id)
    if err != nil {
        // ❌ 陷阱：直接 == 比较
        if err == gorm.ErrRecordNotFound {
            // 永远进不来！因为外层 err 已经是 fmt.Errorf 生成的新对象
            return
        }
        // 逻辑错误地走到了这里，被当成数据库故障报 500
    }
    _ = user
}
```

问题出在：**`fmt.Errorf`** **返回的是一个新的外层错误对象**。直接用 `==` 比较时，比较的是外层错误对象与 `gorm.ErrRecordNotFound` 本身，两者当然不相等。

------

## 二、正确的姿势：`errors.Is`

标准库提供的 `errors.Is(err, target)` 专门用来解决这个问题：

```go
if errors.Is(err, gorm.ErrRecordNotFound) {
    // 准确命中“记录不存在”
}
```

它的优势在于：

1. **穿透错误链**：`errors.Is` 会沿着 `Unwrap()` 方法一层层拆包，哪怕中间经过了 Repository → Service → Middleware 多重包装，只要底层包含 `gorm.ErrRecordNotFound`，都会返回 `true`。
2. **完全兼容未包装场景**：如果 `err` 没有经过包装，`errors.Is` 底层也会直接做判等，没有任何副作用。
3. **语义统一**：不仅是 GORM 的 `ErrRecordNotFound`（以及开启 `TranslateError` 后的 `ErrDuplicatedKey` 等），在判断 `sql.ErrNoRows`、`io.EOF`、`context.DeadlineExceeded` 等哨兵错误（Sentinel Errors）时，都应该统一使用 `errors.Is`。

------

## 三、配套前提：向上抛错时用 `%w`，不要用 `%v`

`errors.Is` 能够穿透的前提，是中间层在包装错误时**保留了错误链**。这就涉及 `fmt.Errorf` 中 `%w` 和 `%v` 的区别：

| **占位符** | **错误文本**   | **错误链**                    | **`errors.Is` 能否匹配底层错误** |
| ---------- | -------------- | ----------------------------- | -------------------------------- |
| **`%w`**   | 包含原错误文本 | **保留**（实现了 `Unwrap()`） | **能**                           |
| **`%v`**   | 包含原错误文本 | **断开**（纯字符串错误）      | **不能**                         |

```go
errW := fmt.Errorf("query user: %w", gorm.ErrRecordNotFound)
errV := fmt.Errorf("query user: %v", gorm.ErrRecordNotFound)

errors.Is(errW, gorm.ErrRecordNotFound) // true
errors.Is(errV, gorm.ErrRecordNotFound) // false（错误链已被截断！）
```

> **经验法则**：
>
> - 需要调用方感知并处理底层错误（如判断“记录不存在”），用 `%w`。
> - 只用于纯文本日志输出，或者刻意隐藏内部数据库实现细节时，用 `%v`。

------

## 四、进阶排查清单

在日常 Code Review 和写业务代码时，可以顺手检查这 3 点：

1. **区分“没查到”和“真出错”**

   ```go
   user, err := gorm.G[User](db).Where("id = ?", id).Take(ctx)
   if errors.Is(err, gorm.ErrRecordNotFound) {
       // 业务分支：数据不存在（如返回 404 或初始化默认值）
   } else if err != nil {
       // 异常分支：超时、连接断开、SQL 错误等，需记录错误日志并返回 500
   }
   ```

2. **注意** **`Find`** **不会返回** **`ErrRecordNotFound`** `First`、`Last`、`Take` 在查不到数据时都会返回 `gorm.ErrRecordNotFound`；但 `Find` 在没查到记录时通常返回 `err == nil`。查单条记录时不要混用 `Find`，否则即使写了 `errors.Is` 也捕获不到。

3. **只在一个地方打日志** 不要在 Repository 层既打日志又 `fmt.Errorf("%w")` 往上抛，否则同一条错误会在调用链上重复刷屏。建议底层只用 `%w` 附加上下文往上返，统一在顶层入口处记录日志。

------

## 总结

- **判等**：永远用 `errors.Is(err, gorm.ErrRecordNotFound)`，告别 `err == gorm.ErrRecordNotFound`。
- **包装**：向上透传需要被识别的错误时，统一用 `fmt.Errorf("...: %w", err)`，避免 `%v` 悄悄切断错误链。

养成这两个小习惯，就能避开 Go 数据库开发中最常见的一类错误处理暗坑。

**来源**

1. [Error Handling | GORM - GORM](https://gorm.io/docs/error_handling.html)
2. [How to Handle Errors in Go: Patterns and Best Practices](https://www.santoshadhikari.com/blog/how-to-handle-errors-in-go-patterns-and-best-practices)
3. [A practical guide to error handling in Go | Datadog](https://www.datadoghq.com/blog/go-error-handling/)
4. [错误处理 - GORM](https://gorm.io/zh_CN/docs/error_handling.html)
5. [Working with Errors in Go 1.13 - The Go Programming Language](https://go.dev/blog/go1.13-errors)
