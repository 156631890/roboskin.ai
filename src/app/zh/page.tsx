import Link from 'next/link';
import JsonLd from '@/components/JsonLd';
import { buildBreadcrumbJsonLd, buildGraphJsonLd, buildPageJsonLd, buildPageMetadata, pageSeo } from '@/lib/seo';

export const metadata = buildPageMetadata('/zh');

const questions = [
  {
    title: '机器人电子皮肤怎么选？先确定控制器需要什么信号',
    body: '要找出夹爪哪一侧先接触，可先比较压阻、电容阵列的覆盖与独立刷新率。要跟踪切向载荷，可检查磁式三轴模块的局部坐标和标定。要观察表面纹理和局部形变，可考虑光学触觉。要捕捉快速碰撞或振动，可评估压电方案，同时另行确认能否持续测量静态载荷。同一原理下的不同封装和读出电路也会改变实际输出。',
    links: [['按任务筛选传感器', '/sensors#task-selector'], ['OpenTac 自定义触觉皮肤', '/research/opentac-custom-tactile-skins-readout-limits-2026'], ['光学与电容方案', '/guides/optical-vs-capacitive-tactile-sensors']],
  },
  {
    title: 'XELA uSkin 能判断夹爪正在滑移吗？',
    body: '剪切力发生变化时，物体可能还没滑动。例如机械臂提起物体时，载荷转移也会改变剪切信号。建议同步录制带标记的物体视频，逐次标出相对运动开始、检测器报警和夹爪动作的时间。把提起但未滑动的试次也纳入统计，分别报告误报、延迟和恢复成功率。',
    links: [['uSkin 手型与模块规格', '/sensors/xela-uskin'], ['滑移标注和抓取恢复', '/guides/slip-detection-robot-hand'], ['Robotiq TSF-85 的压力与振动', '/sensors/robotiq-tsf-85']],
  },
  {
    title: '连接器卡住了，还是已经插到底？',
    body: '两种情况都可能出现载荷上升。建议把插入深度、姿态误差和接触位置与独立的到位判据对照，将歪斜、提前卡住和完全到位分别标注。ADEPT 的一组插装对照中，纯视觉与加入触觉的最终成功次数分别为 3/10 和 8/10。每组只有十次，换成你的零件后需要重新测量。',
    links: [['ADEPT 插装对照条件', '/research/adept-visuo-tactile-dexterity-rl-2026'], ['何时给视觉系统增加触觉', '/guides/when-touch-is-worth-adding-to-vision']],
  },
  {
    title: '软果抓取怎样同时评估防滑和压伤？',
    body: '按成熟度、尺寸和表面湿度分组。先记录抓取、运输和释放过程中的掉落，再在事先约定的时间检查压痕与损伤。比较方案时同时看完整搬运率和损伤率。毛巾、海绵等软物体数据可以帮助设计记录格式，不能直接给出水果的允许夹持力。',
    links: [['夹爪类型与材料取舍', '/robot-grippers'], ['GIST 软物体数据的采样单位', '/research/humanoid-visual-tactile-action-dataset-2025']],
  },
  {
    title: '怎么看 VLA 模型在推理时是否真的用触觉？',
    body: '分别查示教记录、训练奖励、部署时的输入列表和控制日志。DexTaG 使用人手触觉引导训练，蒸馏后的控制器可以在没有实时触觉输入的情况下执行任务。若要证明在线触觉对自己的任务有帮助，可固定相机和任务条件，比较保留、屏蔽与延迟触觉输入后的表现。',
    links: [['VLA 模型输入与权重', '/vla/models'], ['DexTaG 训练和部署', '/news/dextag-tactile-guided-dexterous-retargeting'], ['TactiDex 评测指标', '/research/tactidex-tactile-guided-dexterous-benchmark-2026']],
  },
  {
    title: '如何对齐 LeRobot 视频、关节与触觉时间戳？',
    body: '保留原始采样时间与主机接收时间，先确认各路时钟是否同源。用一次可见且可感知的接触事件估计偏移，在片段末尾复核漂移。按时间而非行号匹配，记录重复、缺失和超出容差的帧。本站公开示例有 445 行、两路相机，没有触觉通道，只能用于核对文件与时序结构。',
    links: [['检查真实 LeRobot 片段', '/guides/lerobot-dataset-format#public-episode'], ['数据验收问答', '/faq/dataset-acceptance']],
  },
  {
    title: '能公开下载的触觉数据可以用于商业训练吗？',
    body: '逐项检查具体版本的数据许可、模型权重许可、第三方素材和再分发条款。2026 年 12 月 12 日的目录快照中，27 条记录有 8 条同时具备公开文件清单和有据可查的数据条款。商业使用仍要逐条核对。保留版本号和条款原文，未明确授权的用途向权利人确认。',
    links: [['按许可筛选数据集', '/datasets#datasets-by-license'], ['27 项数据集审查方法', '/research/state-of-robot-touch-2026'], ['Bench2Dex 数据和评测', '/research/bench2dex-visuo-tactile-bimanual-benchmark-2026']],
  },
];

export default function ChineseGuide() {
  return (
    <article lang="zh-Hans" className="container-shell py-16 text-soft">
      <JsonLd data={buildGraphJsonLd([buildPageJsonLd('/zh'), buildBreadcrumbJsonLd('/zh')])} />
      <div className="mx-auto max-w-4xl space-y-7">
        <p>RoboSkin.ai · 中文指南 · <time dateTime="2026-12-14">2026 年 12 月 14 日</time></p>
        <h1 className="text-3xl font-bold leading-tight text-white md:text-5xl">{pageSeo['/zh'].title}</h1>
        <p className="leading-8">RoboSkin.ai 是独立的机器人触觉研究出版物。我们整理原论文、厂商资料和公开代码。下文把作者报告的结果与建议的验证步骤分开，未进行新的硬件测试。除中文仿真指南外，相关资料以英文为主。</p>
        <nav aria-label="研究入口" className="flex flex-wrap gap-5 text-accent underline underline-offset-4">
          <Link href="/zh/guides/tacex-vs-tacto">中文对比指南 · TacEx 与 TACTO</Link>
          <Link href="/about/name">同名的欧盟项目和产品</Link>
          <Link href="/">English home</Link>
        </nav>
        {questions.map(({ title, body, links }) => (
          <section key={title} className="space-y-4 border-t border-white/15 pt-7">
            <h2 className="text-2xl font-semibold leading-snug text-white">{title}</h2>
            <p className="leading-8">{body}</p>
            <ul className="flex flex-wrap gap-x-5 gap-y-3 text-sm text-accent underline underline-offset-4">
              {links.map(([label, href]) => <li key={href}><Link href={href} hrefLang="en">{label}</Link></li>)}
            </ul>
          </section>
        ))}
        <p className="leading-8">如需针对具体型号或数据版本做资料核查，可以查看<Link href="/research-services" className="text-accent underline">付费研究服务的范围与样例</Link>。发现资料错误，可通过<Link href="/contact?requestType=correction" className="text-accent underline">更正入口</Link>提供原始出处。</p>
      </div>
    </article>
  );
}
