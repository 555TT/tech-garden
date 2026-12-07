# 构建/运行

go run

go build

go install

go tool compile

go tool link

go tool nm

go tool objdump

---

# 模块管理


go mod init / tidy / download / graph / verify / edit / vendor / why

go get

**go list**

---

# 测试

go test

-v

-run 

....

---

# 代码检查/质量

go vet

gofmt / go fmt

go fix

---

# 分析/调试

go tool pprof

 go tool trace

 go tool nm / objdump

 go build -gcflags="-m"(逃逸分析)

---

# 信息查看

## go env

```bash
go env
```

输出所有当前的go环境变量。go env GOROOT 过滤输出。

```bash
go env -w GOPROXY=https://goproxy.cn,direct
```

持久化修改go的环境变量。**使用 go env -w配置的内容会持久化保存到GOENV变量所指向的文件中**。查看env文件位置：go env GOENV

当系统环境变量和go env同时配置某一项时，优先取系统环境变量。优先级：系统环境变量 > go env > Go 默认值

```bah
go env -u GOPROXY
```

取消持久化配置。

## go doc

```bash
go doc -all
```

显示当前包的完整文档，包括**导出的**函数、类型、常量、变量等，以及它们的注释（非导出的不会显示出来）。golang标准库的官方文档就大致是这种格式。

## goversion
