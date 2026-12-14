import Link from 'next/link';
import JsonLd from '@/components/JsonLd';
import { buildBreadcrumbJsonLd, buildGraphJsonLd, buildPageJsonLd, canonicalUrl, pageSeo } from '@/lib/seo';

const references = [
  ['TacEx · GelSight Mini', 'https://arxiv.org/abs/2411.04776'],
  ['DH-Ng/TacEx', 'https://github.com/DH-Ng/TacEx'],
  ['TACTO · DIGIT & OmniTact', 'https://arxiv.org/abs/2012.08456'],
  ['facebookresearch/tacto', 'https://github.com/facebookresearch/tacto'],
  ['Tactile Curiosity Drives Robot Interaction', 'https://arxiv.org/abs/2609.40134'],
];

export default function SimulatorGuide({ language }: { language: 'en' | 'zh-Hans' }) {
  const zh = language === 'zh-Hans';
  const enPath = '/guides/tacex-vs-tacto';
  const zhPath = '/zh/guides/tacex-vs-tacto';
  const path = zh ? zhPath : enPath;
  const page = pageSeo[path];
  const webPage = buildPageJsonLd(path);
  const comparison = zh ? [
    ['已有环境', 'Isaac Sim 或 Isaac Lab 中已有机械臂、夹爪和任务环境。', '已有 PyBullet 场景，或希望单独调用触觉渲染器。'],
    ['参考传感器', '论文以 GelSight Mini 为例，结合 GIPC 软体接触、Taxim 和 FOTS。', '官方仓库提供 DIGIT 和 OmniTact 的网格和配置文件。'],
    ['先检查什么', '检查接触几何与凝胶形变，再检查图像变化能否反映切向运动。', '先对齐相机、网格尺度和接触位姿，再比较无接触与按压时的图像。'],
    ['适合的起点', '在 Isaac Lab 中复现论文的推物或提起任务。', '先复现仓库的独立渲染示例，再接入 PyBullet 中的夹爪。'],
  ] : [
    ['Existing environment', 'A robot, gripper or task already configured in Isaac Sim or Isaac Lab.', 'An existing PyBullet scene or a need for a standalone tactile renderer.'],
    ['Reference sensors', 'The paper combines GIPC soft contact with Taxim and FOTS for GelSight Mini.', 'The repository provides meshes and configurations for DIGIT and OmniTact.'],
    ['First check', 'Check contact geometry and gel deformation before assessing whether images reveal lateral motion.', 'Align the camera, mesh scale and contact pose before comparing unloaded and pressed images.'],
    ['Starting task', 'Reproduce a pushing or lifting task from the Isaac Lab paper.', 'Reproduce the standalone rendering demo before attaching the sensor to a PyBullet gripper.'],
  ];
  const steps = zh ? [
    '固定物体网格、单位、指尖坐标系和运动轨迹。记录代码版本、物理步长、渲染频率和硬件型号。',
    '依次录制无接触、法向按压、保持压入深度横移和释放。每段保存接触位姿、模拟时间和图像时间戳。',
    '根据独立的运动记录标注首次接触和横移开始。比较图像响应延迟、接触区域漂移和释放后的残留信号，保留失败案例。',
    '在相同分辨率、并行环境数和预热条件下测吞吐量。若目标是迁移到真机，用相同轨迹采一组实体传感器数据，单独报告误差。',
  ] : [
    'Fix the object mesh, units, fingertip frame and trajectory. Record the code revision, physics step, render rate and hardware.',
    'Record a no-contact baseline, a normal press, lateral motion at fixed indentation and release. Save contact pose, simulation time and image timestamps for each phase.',
    'Label first contact and the start of lateral motion from the independent motion trace. Compare image delay, contact patch drift and residual signals after release. Keep failed trials.',
    'Match resolution, parallel environment count and warm-up before timing throughput. For hardware transfer, replay the same trajectory on the physical sensor and report errors separately.',
  ];
  return (
    <article lang={language} className="container-shell py-16 leading-relaxed text-soft">
      <JsonLd data={buildGraphJsonLd([webPage, buildBreadcrumbJsonLd(path), {
        '@type': 'TechArticle', '@id': canonicalUrl(path) + '#article',
        mainEntityOfPage: { '@id': webPage['@id'] }, headline: page.title, description: page.description,
        inLanguage: language, datePublished: '2026-12-14', dateModified: page.updated,
        author: { '@id': canonicalUrl('/') + '#organization' },
        citation: references.map(([, url]) => url),
      }])} />
      <div className="mx-auto max-w-4xl space-y-7">
        <nav className="flex flex-wrap justify-between gap-4 text-accent underline underline-offset-4">
          <Link href={zh ? '/zh' : '/tactile-ai'}>{zh ? '机器人触觉指南' : 'Tactile AI'}</Link>
          <Link href={zh ? enPath : zhPath} lang={zh ? 'en' : 'zh-Hans'} hrefLang={zh ? 'en' : 'zh-Hans'}>{zh ? 'English' : '简体中文'}</Link>
        </nav>
        <h1 className="text-3xl font-bold leading-tight text-white md:text-5xl">{page.title}</h1>
        <p className="text-lg text-white">{zh
          ? '已有 Isaac Lab 任务并打算模拟 GelSight Mini，可以先看 TacEx。已有 PyBullet 环境并计划使用 DIGIT 或 OmniTact，可以从 TACTO 开始。先看你要复现的传感器与接触过程，再考虑迁移成本。'
          : 'Start with TacEx for GelSight Mini in an Isaac Lab task. Start with TACTO for DIGIT or OmniTact in PyBullet. Match the sensor and contact you need to reproduce before weighing the cost of changing simulators.'}</p>
        <p>RoboSkin.ai · <time dateTime={page.updated}>{page.updated}</time> · {zh ? '依据论文和项目文档整理，未运行仿真或开展硬件测试。' : 'Paper and documentation review. No simulator or hardware tests were run.'}</p>
        <aside className="signal-panel p-5">
          {zh ? '在找用触觉不确定性引导机器人探索的 TacEx？它是同名的学习方法。' : 'Looking for the TacEx method that uses tactile uncertainty to guide exploration? It shares the simulator’s name. '}
          <Link className="text-accent underline" href="/news/tacex-tactile-curiosity-robot-exploration">{zh ? '阅读触觉探索论文和代码解读（英文）' : 'Read the tactile curiosity paper and code review'}</Link>
        </aside>
        <h2 className="text-2xl font-semibold text-white">{zh ? '传感器、环境与代码怎么对应？' : 'Which sensor, environment and code fit the task?'}</h2>
        <div className="overflow-x-auto" role="region" aria-label={page.title} tabIndex={0}>
          <table className="w-full min-w-[38rem] text-left">
            <thead><tr>{[zh ? '选择依据' : 'Decision', 'TacEx', 'TACTO'].map(text => <th key={text} scope="col" className="p-3 text-white">{text}</th>)}</tr></thead>
            <tbody>{comparison.map(([label, left, right]) => (
              <tr key={label} className="border-t border-white/15 align-top">
                <th scope="row" className="p-3 text-white">{label}</th><td className="w-2/5 p-3">{left}</td><td className="w-2/5 p-3">{right}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
        <p>{zh ? '不同传感器的光路、几何和输出都不同。直接比较两张图的像素误差，无法判断哪个仿真器更接近真实接触。' : 'Sensor optics, geometry and outputs differ. Pixel error between images from different sensors cannot tell you which simulator better reproduces real contact.'}</p>
        <h2 className="text-2xl font-semibold text-white">{zh ? '如何设计一次可复查的对照实验？' : 'How can you compare the two on a matched contact?'}</h2>
        <ol className="list-decimal space-y-3 pl-6">{steps.map(step => <li key={step}>{step}</li>)}</ol>
        <p>{zh ? '若目标是判断夹爪能否避免掉落，还需要额外测量控制器的反应时间和实际抓取结果。' : 'For a grasp recovery claim, also measure the controller response time and whether the gripper retained the object. '}
          <Link href="/guides/slip-detection-robot-hand" className="text-accent underline">{zh ? '查看滑移检测与恢复评估（英文）' : 'Evaluate slip detection and recovery'}</Link>
        </p>
        <h2 className="text-2xl font-semibold text-white">{zh ? '论文与源代码' : 'Papers and source code'}</h2>
        <ul className="space-y-2">{references.map(([name, url]) => <li key={url}><a className="text-accent underline underline-offset-4" href={url}>{name}</a></li>)}</ul>
      </div>
    </article>
  );
}
