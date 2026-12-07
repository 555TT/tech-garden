# 一、git基础概念

## 工作区域

- 远程仓库**：** 就是我们托管在github或者其他代码托管平台上的仓库。
- 本地仓库**：** 就是在我们本地通过`git init`或`git clone`命令建的仓库。
- **工作区：** 就是我们写代码、编辑文件的地方。
- **暂存区：** 当工作区的内容写好了之后，就会通过add命令，将工作区的内容放到暂存区，等待commit命令提交到本地仓库中。
- **版本库**：执行 `git commit` 后，提交历史被永久保存的地方。

## 文件状态

用git status命令显示的文件状态

- 未跟踪的（untracked）**：** 表示在工作区新建了某个文件，**从来没有过add**。
- 已修改（modified）**：** 表示在工作区中修改了某个文件，**没有 add**（之前add了某个文件然后commit了，现在又修改了这个文件，**commit前还要再add一次**）。
- 已暂存（staged）**：** 表示把已修改的文件已add到暂存区。
- 已提交（commit）**：** 表示文件已经commit到本地仓库保存起来了。

再强调一下，之前add了某个文件然后commit了，现在又修改了这个文件，**commit前还要再add一次！！！**你没有这个感知是因为大部分的ide比如idea、pycharm等都是执行的`git commit file1 file2 -m "提交这些文件"`，指定文件的`git commit`命令会自动执行git add然后commit。但这种方法只对“已修改文件”有效，新文件（untracked）不会被提交 。

# 二、日常高频操作

## 初始化和克隆

1. 初始化仓库

```bash
git init
```

2. 克隆远程仓库

用于将远程仓库的默认分支（远程仓库的默认分支不一定是master/main）克隆到本地。克隆后本地就有一个本地仓库。注意：**远程仓库不管哪个分支都是一个url**，所以你想要克隆其它分支时就要指定分支，例如，如果你要克隆develop分支，可以使用以下命令:

```bash
git clone -b develop <repository-url>
```

或者

```bash
git clone --branch develop <repository-url>
```

**经典场景：本地已经有个本地仓库，但是对应的远程仓库还未创建，怎么将本地代码推到远程仓库？**

步骤：

①创建一个远程仓库

```bash
git init
```

添加.gitignore文件

②检查远程仓库信息，本地仓库是否和一个远程仓库关联

```bash
git remote -v
```

（输出空说明没有任何关联远程仓库）

③为本地仓库设置远程仓库

```bash
git remote add origin <远程仓库地址>
```

（origin：远程仓库约定俗成的名称）

更改远程仓库地址，例如要从https方式改为ssh

```bash
git remote set-url origin git@github.com:555TT/hao-nft.git
```

④如果本地仓库也是一个新仓库，没有任何commit，那么**此时本地仓库也没有分支**，没有分支就无法pull/push代码，可以将本地全部文件先创建一个commit，就会默认出现主分支

```bash
git add .	# 将本地所有的新文件/改动添加到暂存区
git commit -m	# 将所有改动创建一个commit
```

创建了一个commit，此时就会有一个主分支main/master。

⑤如果远程仓库是一个空仓库，那么远程仓库没有一个commit，也没有分支，将本地commit推送到远程仓库

```bash
git push -u origin main
```

-u 是 --set-upstream 的简写，表示远程仓库的默认分支是main。这样远程仓库就生成一个main分支了且和本地仓库的main关联

⑥如果远程仓库已经有了commit，比如创建仓库时自动创建readme文件，可以先拉取使本地是最新的

但是此时直接使用git pull拉取，git不知道要拉取远程仓库的哪个分支，要先设置本地分支关联的远程仓库的哪个分支

```bash
git branch --set-upstream-to=origin/main main	# 设置本地 main 跟踪远程 origin/main，此后git pull和git push时就不用指定分支了。
```

设置了关联分支后，因为本地main分支和远程main分支是不相关的分支，两个分支没有共同祖先commit，此时直接拉取会报错：

```tex
fatal: refusing to merge unrelated histories
```

所以这次拉取的时候要设置一下允许合并不相关的分支

```bash
git pull --allow-unrelated-histories --no-rebase // --no-rebase指定为merge合并方式
```

因为是不相关的分支拉取，可能会有冲突，此时拉取会弹出一个文本编辑，直接关闭就好了。

⑥然后将本地文件push到远程仓库：

```bash
git push
```

或者直接强制push

```bash
git push -u origin main --force
```

## 暂存与提交

1.将已经修改的文件或新增的文件添加到暂存区：git add

添加指定文件：

```bash
git add [file1] [file2] ...
```

![点击并拖拽以移动](data:image/gif;base64,R0lGODlhAQABAPABAP///wAAACH5BAEKAAAALAAAAAABAAEAAAICRAEAOw==)

也可以添加指定目录（会递归的添加子目录）：

```bash
git add src/
```

![点击并拖拽以移动](data:image/gif;base64,R0lGODlhAQABAPABAP///wAAACH5BAEKAAAALAAAAAABAAEAAAICRAEAOw==)

添加**当前目录下**的所有变更(git add .不是将全部的修改都加入暂存区，而是当前目录下的全部文件，如果位于仓库根目录，那就是全部文件了)

```bash
git add .
```

通配符匹配添加

```bash
git add *.js
```



2.将已经添加到暂存区的文件提交到仓库：git commit

```bash
git commit -m "提交信息"
```

![点击并拖拽以移动](data:image/gif;base64,R0lGODlhAQABAPABAP///wAAACH5BAEKAAAALAAAAAABAAEAAAICRAEAOw==)

（如果修改了文件，commit之前要先add！）

**经典场景：一次修改了很多文件，但其中某些文件不想提交，怎么提交指定某些文件？**

推荐的做法：先对指定文件执行git add ，然后再git commit "..."

另一种ide中的做法，直接对指定文件执行git commit file1 file2 -m "..."，但这种方式无法提交上新增的还没被git追踪的文件。

3.**显示当前git仓库的状态（最常用）**

```bash
git status
```

git status主要在检查工作区、暂存区、当前提交三块内容的差异。主要回答了几个问题：有没有文件被修改但还没 add、有没有文件已经 add但还没 commit、有没有新文件 、有没有删除文件 、有没有冲突、当前是落后于远程仓库还是提前于远程仓库。通过git status你都能知道，执行git add .和git commit之前你都应该执行一把git status，所以这个命令是最核心的命令。

4.git diff

①查看工作区和暂存区的差异，也就是“改了，还没add的内容”。能清楚的看到每个改动的文件添加了哪些行、删除了哪些行。

```bash
git diff	# 查看全部改动
git diff ./通用工具/git操作总结.md	# 查看某个文件
```

②查看暂存区和最新一次提交(HEAD)的差异，也就是已经add还没commit的内容

```bash
# 两个命令都行
git diff --cached
git diff --staged
```

③查看工作区和HEAD的差异，也就是查看所有未提交的修改（包括已经add和未add的）

```bash
git diff HEAD
```

④对比两次提交

```bash
git diff commit1 commit2
# 例如
git diff db2a623 caaa9c8
```

⑤查看当前分支对比主分支改动了哪些

```bash
git switch feature/select-card # 切换到feature/select-card分支
git diff master # 查看feature/select-card对比master分支做了哪些改动
```

能diff出来所有改动，包含已经commit、已经add的**和未add的**

⑥当改动很多时一行一行显示看着很累，一些更方便的查看diff的方式

```bash
git diff master --name-only	# 只看文件名，只列出改动了哪些文件，不显示具体内容
git diff master --stat # 显示每个文件改了多少行，末尾有总计
git diff master -- service/exercise_note/question.go # 只看某个文件的差异
git diff master -- service/ # 只查看某个目录下所有文件
git diff master --ignore-all-space # 忽略空格、空行等空白符的变化，只看实质性改动
# 这些参数都能组合着用，比如git diff HEAD --stat --ignore-all-space service/exercise_note/question.go
```

组合拳：先用`--stat`看全局，再挑感兴趣的文件用`git diff master -- \[文件路径\]` 细看。

git diff还有很多高级用法，实际用到了可以再搜索。

## 撤销与回退

①把文件从暂存区中拿出来，即已经对git add的文件取消暂存。

```bash
git restore --staged .  #将所有暂存的文件取消暂存
git restore --staged main.go # 取消暂存指定的文件
```

②如果你已经 commit了，甚至已经 push 到远程仓库了，但又想撤回它。

方式一：只是想撤回某个提交的更改，但保留历史记录：

使用 revert，它会**创建一个新的 commit 来“反做”指定的提交**。

```bash
git revert <commit_hash>
git push
```

这种方式就是用一个新的commit来删除掉那次commit修改的文件

方式二：想完全删除某个已经 push 的提交，比如误提交了密码/大文件/隐私信息：

使用 reset + 强制 push（危险，谨慎使用）

```bash
# 回退到某个提交，不保留之后的提交
git reset --hard <commit_hash>

# 强制推送到远程
git push  --force
```

就是直接回退到某个提交！！

git reset的三种参数：

```bash
git reset --soft
git reset --mixd
git reset --hard
```



# 三、分支管理

## 分支基础

先搞清什么是分支，很多人误以为分支是代码副本，其实不是。例如：

```tex
commitA — commitB — commitC   (main)
```

main只是指向提交C，并没有复制代码。

**HEAD** 是一个特殊指针，表示你当前在哪个分支或者说在哪个提交上，例如：

```tex
HEAD → main → commitC
```

也就是HEAD指向main分支，main分支指向提交C

1. 创建分支

```bash
git branch feature/GGB #根据当前的HEAD分支创建新的名为feature/GGB的分支
git branch feature/GGB dev #根据dev分支创建新的名为feature/GGB的分支
```

如果是在本地仓库创建的分支，要把这个分支推送到远程仓库，push时要指定推送的远程仓库分支。例如我要把新创建的feature/GGB分支推送到远程仓库就要执行

```bash
git push --set-upstream origin feature/GGB
```

2. 切换分支

```bash
git switch 目标分支名 #新版git推荐使用git switch 而不是git checkout
```

本质就是将HEAD指向了新的分支。当切换分支时，工作区也会发生变化，也就是本地文件也切换成了另一个分支的文件。

3. 删除分支

（1）如果想把一个分支在本地仓库删除，然后同步到远程仓库

①删除本地分支

```bash
git branch -d dev #删除dev分支
```

这里的 `-d` 是安全删除，只有 Git 确认该分支的修改已经合并，才会允许删除。

②删除远程分支

```bash
git push origin --delete feature
```

（2）如果要给分支已经在远程仓库删除过了，想清理本地记录，例如远程仓库已经把dev分支删了，但是本地执行git branch -a还显示这个分支

```bash
git fetch --prune
```

执行git pull是不能将远程仓库上的分支删除 同步过来的。

## 分支合并

```bash
git merge
git rebase
```

**git merge/rebase到底是哪合并到哪了？**

一句话，就是你当前位于哪个分支上就合并到了哪个分支上，例如:git switch feature切换到feature分支 , git merge main 就是将main主分支的新内容合并到feature分支上。

**git rebase到底是怎么合并的？**

用一个例子来解释：

起初git log：

![img](../assets/images/git-notes/01.png)

也就是![img](../assets/images/git-notes/02.png)

起初只有main这一个分支。在c1这个提交之后，新建了一个feature分支，然后在main又新增了两个commit：c2、c3，在feature上新增了两个commit：c4、c5。

现在把feature合并到main上。

操作：git checkout main切换到main分支，然后执行git rebase feature，也就是对main进行变基。

执行git rebase feature的具体过程：站在main上，先把最近公共祖先c1以后的commit也就是c2、c3删除，生成新的c2'、c3'，然后接到c5的后面。也就变成了下面这样：

![img](../assets/images/git-notes/03.png)

![img](../assets/images/git-notes/04.png)

需要强调的是，c2和c3是新的c2和c3，虽然提交内容和原来的一样，但是commit hash值是不同的。 

## 拉取/推送

```
git push # 将本地的新提交推送到远程仓库
```

**push之前要先拉取最新的代码**，养成习惯！

或者强制push：

```
git push --force #将远程仓库强制更新为你的本地仓库，这很危险！！！
git pull # 拉取远程仓库最新的commit
```

 **git pull=git fetch + git merge/rebase**。git fetch命令用于从远程仓库获取最新的代码提交和分支信息，但它**不会将获取到的内容应用到你的工作目录或当前分支**，也不会改变你本地仓库的历史记录。相当于是将远程仓库的最新信息下载到你的本地仓库，你可以通过git merge或git rebase将这些更新合并到你的当前分支。

拉取时指定合并方式

```bash
git pull --no-rebase origin master // 采用merge方式将origin master合并到本地master
git pull --rebase origin master // 采用rebase方式将origin master合并到本地master
```

## 用 worktree 并行处理多个分支

`git worktree` 可以给同一个 Git 仓库增加工作目录。比如当前分支还有未提交的改动，这时要紧急修另一个分支，或复现某个部署版本，就可以在新目录里操作，原来的改动留在原地。

以下命令从原仓库根目录执行。`git worktree` 用来管理工作目录，路径开头的 `../` 表示上一级目录，因此新工作目录会和原仓库并排放置。

**检出已有分支**

```bash
git worktree add ../repo-dev dev
```

- `add` 创建一个工作目录。
- `../repo-dev` 是新工作目录的路径。
- `dev` 是要在新目录中检出的已有本地分支。

这条命令给当前仓库添加 `repo-dev` 工作目录，并在里面检出已有的 `dev` 分支。

**新建分支并检出**

```bash
git worktree add -b fix/bug ../repo-fix main
```

- `add` 创建一个工作目录。
- `-b fix/bug` 创建名为 `fix/bug` 的分支并检出它。
- `../repo-fix` 是新工作目录的路径。
- `main` 是新分支的起点，Git 从 `main` 当前指向的提交创建 `fix/bug`。

**检出指定提交**

```bash
git worktree add --detach ../repo-check abc1234
```

- `add` 创建一个工作目录。
- `--detach` 让新目录的 `HEAD` 直接指向提交。
- `../repo-check` 是新工作目录的路径。
- `abc1234` 是要检出的提交哈希，实际使用时替换成目标提交的哈希。

**查看工作目录**

```bash
git worktree list
```

- `list` 列出该仓库的工作目录、各自的路径、当前提交，以及检出的分支或 `detached HEAD` 状态。

**移动工作目录**

```bash
git worktree move ../repo-fix ../repo-hotfix
```

- `move` 移动工作目录，同时更新 Git 记录的路径。
- `../repo-fix` 是当前路径。
- `../repo-hotfix` 是移动后的路径。

**移除工作目录**

```bash
git worktree remove ../repo-hotfix
git worktree remove ../repo-hotfix # 强制移除
```

- `remove` 移除工作目录及其登记记录，保留对应的分支。
- `../repo-hotfix` 是要移除的工作目录路径。默认需要先处理目录中的未提交改动和未跟踪文件。

**Git 默认不允许同一个本地分支同时在两个工作目录中检出。** 如果只是要查看同一份代码，可以用 `--detach` 检出该分支指向的提交。

---

**为什么用 worktree，在其它目录中再 clone 一份也可以吗？**

两种方式都可以在不同目录里同时处理不同分支。区别在于这些目录是否共享同一个 Git 仓库。

- `git worktree` 给现有仓库增加工作目录。每个目录有独立的工作文件和暂存区，但共享分支和提交历史。比如在新目录的 `fix/bug` 分支提交后，原目录立刻就能用 `git log fix/bug` 看到这次提交。
- `git clone` 创建独立的仓库。两个仓库可以各自检出 `dev`，各自提交。如果是从远程克隆，原仓库里尚未推送的提交需要另行同步。

临时切到别的分支修问题，或复用本地已有的提交排查版本，可以用 `worktree`。需要让两份仓库独立演进，或在两个目录里分别检出并维护自己的 `dev` 分支，可以用 `clone`。

# 四、git规范

## 分支规范

分支命名要用`-`连接而不是`_`，例如`feature/equity-card-list`而不是`feature/equity_card_list`。

前缀要分类

| 前缀    | 用途                                       | 示例                      |
| ------- | ------------------------------------------ | ------------------------- |
| feature | 新功能开发                                 | feature/user-login        |
| bugfix  | bug修复                                    | bugfix/login-timeout      |
| hotfix  | 紧急线上修复                               | hotfix/pay-crash          |
| release | 版本发布准备                               | release/v2.1.0            |
| chore   | 构建/工具/日常维护清理，.gitignore的修改等 | chore/update-dependencies |

分支名可以带上工单/需求单号，例如feature/pms-188249-user-login

## commit message规范

一个commit message的推荐格式：\<type\>(scope):\<description\>

八种类型，覆盖日常提交

| type     | 含义      | 示例                                        |
| -------- | --------- | ------------------------------------------- |
| feat     | 新增功能  | feat(user):添加用户登录功能                 |
| fix      | 修复bug   | fix(api):修复接口超时                       |
| docs     | 文档更新  | docs:(appconfig):同步appconfig的接口文档    |
| style    | 代码格式  | style(appconfig):go fmt 格式化appconfig代码 |
| refactor | 代码重构  | refactor(appconfig):重构配置保存逻辑        |
| perf     | 性能优化  | perf(appconfig):优化缓存命中率              |
| test     | 测试相关  | test(appconfig):增加单元测试                |
| chore    | 构建/工具 | chore:升级gin依赖版本                       |

1. message末尾不加句号，最好不要超过50个字符
2. 一个commit最好只改动一个问题

# 五、必要配置

1. 给git开梯子

明明打开了clash等工具还是显示无法连接到GitHub

```bash
fatal: unable to access 'https://github.com/555TT/tech-garden.git/': Failed to connect to github.com port 443 after 75031 ms: Couldn't connect to server
```

那是因为git默认不会走你的代理工具，需要手动配置。

解决办法：在git的全局配置文件中新增配置：

```tex
[http]
				proxy = http://127.0.0.1:7897
```

或者执行命令写入

```bash
git config --global http.proxy http://127.0.0.1:7890
```

![点击并拖拽以移动](data:image/gif;base64,R0lGODlhAQABAPABAP///wAAACH5BAEKAAAALAAAAAABAAEAAAICRAEAOw==)

取消设置代理：

```bash
git config --global --unset http.proxy
```

![点击并拖拽以移动](data:image/gif;base64,R0lGODlhAQABAPABAP///wAAACH5BAEKAAAALAAAAAABAAEAAAICRAEAOw==)

或把配置文件中的配置信息注释掉。

（注意的是，配置代理后，要打开clash等工具）

2. 让commit历史更美观 

   git log默认只会输出当前分支的的提交记录，如果要打印特定分支的log，则：

   ```bash
   git log [分支名]
   ```

   ![点击并拖拽以移动](data:image/gif;base64,R0lGODlhAQABAPABAP///wAAACH5BAEKAAAALAAAAAABAAEAAAICRAEAOw==)

   如果要输出全部，则：

   ```bash
   git log --all
   ```

   ![点击并拖拽以移动](data:image/gif;base64,R0lGODlhAQABAPABAP///wAAACH5BAEKAAAALAAAAAABAAEAAAICRAEAOw==)

   如果要**图形**的方式绘制提交历史的分支和合并关系，则：

   ```bash
   git log --all --graph --decorate --oneline
   ```

   ![点击并拖拽以移动](data:image/gif;base64,R0lGODlhAQABAPABAP///wAAACH5BAEKAAAALAAAAAABAAEAAAICRAEAOw==)

   效果就会像这样：

   ![img](../assets/images/git-notes/05.png)

   解释：红色的origin/main是远程仓库的main分支所处于的版本（此处是1e32b7f），红色的origin/feature是远程仓库的feature分支所处于的版本（此处是43d0a7d），绿色的main是本地仓库的main分支所处于的版本（此处是1e32b7f)，绿色的feature是本地仓库的feature所处于版本(43d0a7d)。蓝色的HEAD是本地仓库目前处于的分支（也就是说当前已经git checkout到了feature分支上了），红色的origin/HEAD是远程仓库目前处于的分支(此处是main分支。没有做过什么配置，默认一直在main分支）。分析这个打印结果可以看出本地仓库和远程仓库是一致的，而feature比main超前了3了commit，落后main一个commit。

   这个命令很常用，**为命令设置别名，在.gitconfig文件里配置：**

   ```bash
   [alias]
     lg =log --all --graph --decorate --oneline
   ```

   ![点击并拖拽以移动](data:image/gif;base64,R0lGODlhAQABAPABAP///wAAACH5BAEKAAAALAAAAAABAAEAAAICRAEAOw==)

   这样你输入git lg就会执行上面一大串命令。这个git log的输出内容还可以自定义美化，例如这样：

   ```bash
   git log --color --graph --pretty=format:'%Cred%h%Creset -%C(yellow)%d%Creset %s %Cgreen(%cr) %C(bold blue)<%an>%Creset' --abbrev-commit
   ```

   ![点击并拖拽以移动](data:image/gif;base64,R0lGODlhAQABAPABAP///wAAACH5BAEKAAAALAAAAAABAAEAAAICRAEAOw==)

   具体命令细节可以自行搜索。

3. 通过SSH key认证方式操作远程仓库

终端执行

```bash
ssh-keygen -t rsa -b 4096 -C "你的邮箱"
```

然后将公钥保存到github的ssh key

# 六、其它

1.为什么有的命令参数前面是一个-有的是两个--？例如git log --all和git log -a都可以？

- 短选项 (`-`)：方便快速输入，适合常用的、简单的操作。例如，`-p` 比 `--patch` 快得多。
- 长选项 (`--`)：虽然输入稍长，但可读性极强，含义明确，不易混淆。`--graph` 比 `-g` (如果存在的话) 清楚多了。这对于复杂的命令和脚本尤其重要

可以简单理解为一个短横线是简写两个短横线是完整单词

2.idea、pycharm等JetBrains的ide中，文件的颜色状态：

![img](../assets/images/git-notes/06.png)

红色表示文件未加入版本控制，绿色表示已加入版本控制但尚未提交，蓝色表示已提交但有修改，白色（也就是正常颜色，无色）表示已提交且无修改
