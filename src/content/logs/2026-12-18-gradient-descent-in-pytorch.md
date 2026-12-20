---
title: "用 PyTorch 理解一次梯度下降"
description: "从最简单的二次函数出发，把梯度、学习率与自动求导串起来，再用十几行 PyTorch 代码验证手工推导。"
date: "2026-12-18"
category: "学习笔记"
tags: ["PyTorch", "梯度下降", "深度学习"]
draft: false
featured: false
sample: true
---

> **写作示例 · 可替换**  
> 这篇学习笔记以最基础的梯度下降为例，示范如何把公式、代码运行结果和自己的疑问放进同一篇日志。它不是 Hattie 的真实学习记录。

## 从一个最小的问题开始

梯度下降听起来像一个很大的词，但它的核心动作只有一个：**看着坡最陡的方向，往反方向走一小步。**

为了只关注这件事，先不考虑神经网络，只考虑一个最简单的优化问题：

$$
\min_{w} L(w), \qquad L(w) = (w - 3)^2.
$$

它的最低点在 $w^{*}=3$，最小值是 $0$。导数是

$$
L'(w) = 2(w - 3).
$$

梯度告诉我们函数在当前点上升最快的方向，所以参数更新应该减去梯度：

$$
w_{k+1} = w_k - \eta \, L'(w_k) = w_k - 2\eta (w_k - 3).
$$

其中 $\eta>0$ 是**学习率**，也就是每一步迈多大。这里选择 $\eta=0.1$，从 $w_0=0$ 出发。第一次更新：

$$
w_1 = 0 - 0.1 \times 2(0-3) = 0.6.
$$

原来离目标 $3$ 很远，走一步之后到了 $0.6$。继续迭代，离最低点越来越近。

## 用 PyTorch 验证手工推导

手工算几步之后，我想用代码核对一下。PyTorch 的 `requires_grad=True` 会记录计算图，`backward()` 则用反向传播把梯度累积到 `w.grad` 里。

```python
import torch

w = torch.tensor([0.0], requires_grad=True)
lr = 0.1

for step in range(1, 21):
    loss = (w - 3) ** 2
    loss.backward()

    with torch.no_grad():
        w -= lr * w.grad

    grad = w.grad.item()
    loss_value = loss.item()
    w.grad.zero_()

    if step in (1, 2, 5, 10, 20):
        print(f"step={step:2d}  w={w.item():.4f}  loss={loss_value:.4f}  grad={grad:.4f}")
```

运行后得到：

```text
step= 1  w=0.6000  loss=9.0000  grad=-6.0000
step= 2  w=1.0800  loss=5.7600  grad=-4.8000
step= 5  w=2.0170  loss=1.5099  grad=-2.4576
step=10  w=2.6779  loss=0.1621  grad=-0.8053
step=20  w=2.9654  loss=0.0019  grad=-0.0865
```

把每一步之后的参数与手工公式对照，前几次迭代完全一致：

| 更新次数 $k$ | $w_k$ | 离最优点的距离 $\lvert w_k-3\rvert$ |
| ---: | ---: | ---: |
| 0 | 0.0000 | 3.0000 |
| 1 | 0.6000 | 2.4000 |
| 2 | 1.0800 | 1.9200 |
| 5 | 2.0170 | 0.9830 |
| 10 | 2.6779 | 0.3221 |
| 20 | 2.9654 | 0.0346 |

代码里的 `loss` 是更新前的损失，`grad` 也是更新前算出的梯度，所以第 1 行打印的是用 $w_0=0$ 算出的损失和梯度，以及更新后的 $w_1=0.6$。这点在一开始容易看混。

## 为什么学习率不能太大

令误差 $e_k = w_k - 3$，更新公式可以改写成

$$
e_{k+1} = (1 - 2\eta)e_k.
$$

因此误差每一步都乘以同一个因子 $(1-2\eta)$。要让它最终趋近于 $0$，必须有 $|1-2\eta|<1$，也就是 $0<\eta<1$。在这个例子里，$\eta=0.1$ 对应每次把误差缩小到原来的 $0.8$ 倍，于是

$$
w_k = 3\left(1 - 0.8^k\right).
$$

这也解释了为什么学习率太大会出问题：如果 $\eta=1$，因子变成 $-1$，参数会在 $0$ 和 $6$ 之间来回跳动；如果 $\eta>1$，误差的绝对值还会越来越大，更新直接发散。

当然，真实神经网络的损失函数远比一个开口向上的抛物线复杂。但“梯度方向”“步长”“沿负梯度下降”这三个直觉是一样的。

## 自动求导与优化器分别在做什么

回看这段代码，可以把一次训练拆成四件事：

1. **前向计算**：由参数 $w$ 算出损失 $L$。
2. **反向传播**：`loss.backward()` 利用链式法则，把 $\partial L/\partial w$ 累积到 `w.grad`。
3. **参数更新**：优化器按照 $w \leftarrow w-\eta g$ 修改参数。
4. **清空梯度**：PyTorch 默认会累加梯度，所以下一次反向传播前需要清零。

在真正的项目里，我通常会交给优化器管理第 3、4 步：

```python
w = torch.tensor([0.0], requires_grad=True)
optimizer = torch.optim.SGD([w], lr=0.1)

for _ in range(20):
    optimizer.zero_grad()
    loss = (w - 3) ** 2
    loss.backward()
    optimizer.step()

print(round(w.item(), 4))  # 2.9654
```

这里最容易混淆的是：`backward()` 只负责**算出**梯度，`step()` 才真正**使用**梯度更新参数。二者之间由优化器连接，而不是自动求导替我们完成更新。

## 留给自己的三个问题

- 如果损失函数不是二次函数，学习率还能靠一个简单的公式判断吗？
- 为什么随机梯度下降用一小批样本估计的梯度，仍然可能帮助模型收敛？
- 当参数有很多维时，“梯度方向是上升最快方向”这句话的几何含义是什么？

这些问题目前还没有完全想清楚，先记在这里，留给下一次学习。

## 参考资料

- [PyTorch Tutorials: Automatic Differentiation with `torch.autograd`](https://pytorch.org/tutorials/beginner/basics/autogradqs_tutorial.html)
- [PyTorch Tutorials: Optimizing Model Parameters](https://pytorch.org/tutorials/beginner/basics/optimization_tutorial.html)
