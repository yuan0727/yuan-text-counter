<script lang="ts">
  import { analyzeText, createExportFileName, createReport } from './lib/core/textStats';

  const sampleText =
    '文本计数器适合在写博客、整理文案、准备简历和发布说明时使用。它会在本地统计字符、字数、段落、阅读时间和高频关键词。\\n\\nYuan Tools keeps small utilities fast, clean, and offline-first.';

  let input = '';
  let copied = false;

  $: stats = analyzeText(input);
  $: report = createReport(input);
  $: hasText = input.trim().length > 0;

  $: metrics = [
    ['总字数', stats.words],
    ['字符数', stats.characters],
    ['不含空白', stats.charactersNoSpaces],
    ['中文字符', stats.chineseCharacters],
    ['英文单词', stats.englishWords],
    ['数字', stats.numbers],
    ['行数', stats.lines],
    ['段落', stats.paragraphs],
    ['句子', stats.sentences],
    ['UTF-8 字节', stats.bytes],
    ['阅读时间', `${stats.readingMinutes} 分钟`],
    ['朗读时间', `${stats.speakingMinutes} 分钟`]
  ];

  function useSample() {
    input = sampleText;
    copied = false;
  }

  function clearText() {
    input = '';
    copied = false;
  }

  async function copyReport() {
    try {
      await navigator.clipboard.writeText(report);
      copied = true;
      window.setTimeout(() => (copied = false), 1400);
    } catch {
      copied = false;
    }
  }

  function exportReport() {
    const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = createExportFileName();
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }
</script>

<main class="app-shell">
  <section class="workspace" aria-label="文本计数器">
    <header class="topbar">
      <div>
        <p class="eyebrow">Yuan Tools</p>
        <h1>文本计数器</h1>
      </div>
      <div class="top-actions">
        <button type="button" on:click={useSample}>示例文本</button>
        <button class="primary" type="button" on:click={clearText} disabled={!hasText}>清空</button>
      </div>
    </header>

    <div class="tool-layout">
      <section class="panel input-panel" aria-label="文本输入">
        <div class="panel-head">
          <div>
            <p class="eyebrow">Input</p>
            <h2>输入文本</h2>
          </div>
          <span>{stats.characters} 字符</span>
        </div>
        <textarea
          bind:value={input}
          placeholder="粘贴博客、文案、简历、发布说明或任意文本，统计结果会立即更新。"
          aria-label="需要统计的文本"
        ></textarea>
      </section>

      <section class="panel result-panel" aria-label="统计结果">
        <div class="panel-head">
          <div>
            <p class="eyebrow">Stats</p>
            <h2>统计结果</h2>
          </div>
          <div class="actions">
            <button type="button" on:click={copyReport} disabled={!hasText}>{copied ? '已复制' : '复制报告'}</button>
            <button type="button" on:click={exportReport} disabled={!hasText}>导出 TXT</button>
          </div>
        </div>

        {#if hasText}
          <div class="metric-grid">
            {#each metrics as [label, value]}
              <article>
                <span>{label}</span>
                <strong>{value}</strong>
              </article>
            {/each}
          </div>

          <div class="keyword-section">
            <div class="section-title">
              <span>高频关键词</span>
              <strong>{stats.keywords.length} 个</strong>
            </div>
            {#if stats.keywords.length}
              <div class="keywords">
                {#each stats.keywords as keyword}
                  <span>{keyword.term}<b>{keyword.count}</b></span>
                {/each}
              </div>
            {:else}
              <div class="empty-state compact">输入更多重复词语后会显示关键词。</div>
            {/if}
          </div>
        {:else}
          <div class="empty-state">等待输入文本。所有统计都在本地即时完成。</div>
        {/if}
      </section>
    </div>
  </section>
</main>
