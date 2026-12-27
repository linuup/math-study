// App State
let currentStage = 'senior';
let currentChapterId = null;
let chaptersData = window.MATH_CHAPTERS || [];

// Stage Tab Switch
const stageTabs = document.querySelectorAll('.stage-tab');
stageTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    stageTabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    currentStage = tab.getAttribute('data-stage');
    renderChapterList();

    // Select first chapter of stage if current not in it
    const first = chaptersData.find(c => c.categoryId === currentStage);
    if (first) {
      loadChapter(first.id);
    }
  });
});

// Render Chapters List
const chapterListEl = document.getElementById('chapterList');
const searchInput = document.getElementById('searchInput');

function renderChapterList(filterKeyword = '') {
  chapterListEl.innerHTML = '';
  const filtered = chaptersData.filter(c => {
    const matchesStage = c.categoryId === currentStage;
    const matchesSearch = filterKeyword === '' ||
      c.title.toLowerCase().includes(filterKeyword.toLowerCase()) ||
      c.content.toLowerCase().includes(filterKeyword.toLowerCase());
    return matchesStage && matchesSearch;
  });

  filtered.forEach((chap, idx) => {
    const item = document.createElement('a');
    item.className = `chapter-item ${chap.id === currentChapterId ? 'active' : ''}`;
    item.href = `#${chap.id}`;

    // Clean Title & Standard Number Display
    const label = chap.chapterLabel || `第${idx + 1}章`;
    const title = chap.displayTitle || chap.title.replace(/^#+\s*/, '');
    let truncated = title;
    if (truncated.length > 17) truncated = truncated.slice(0, 17) + '...';

    item.innerHTML = `
          <span title="${title}">${truncated}</span>
          <span class="chapter-num">${label}</span>
        `;

    item.addEventListener('click', (e) => {
      e.preventDefault();
      loadChapter(chap.id);
      history.pushState(null, null, `#${chap.id}`);
    });

    chapterListEl.appendChild(item);
  });
}

searchInput.addEventListener('input', (e) => {
  renderChapterList(e.target.value.trim());
});

// Toggle Sidebar (Collapse inside Sidebar & Floating Handle)
const sidebarCollapseBtn = document.getElementById('sidebarCollapseBtn');
const sidebarFloatingHandle = document.getElementById('sidebarFloatingHandle');
const sidebar = document.getElementById('sidebar');
const appLayout = document.getElementById('appLayout');
const articleScroll = document.getElementById('articleScroll');
const articleBody = document.getElementById('articleBody');
const tocNav = document.getElementById('tocNav');

function setSidebarCollapsed(collapsed) {
  if (collapsed) {
    sidebar.classList.add('collapsed');
  } else {
    sidebar.classList.remove('collapsed');
  }
  localStorage.setItem('sidebar_collapsed', collapsed ? 'true' : 'false');
}

function applySidebarInitialState() {
  if (window.innerWidth > 768) {
    const savedCollapsed = localStorage.getItem('sidebar_collapsed') === 'true';
    if (savedCollapsed) {
      sidebar.classList.add('collapsed');
    }
  }
}

if (sidebarCollapseBtn) {
  sidebarCollapseBtn.addEventListener('click', () => setSidebarCollapsed(true));
}
if (sidebarFloatingHandle) {
  sidebarFloatingHandle.addEventListener('click', () => setSidebarCollapsed(false));
}

// Alt+B Shortcut to toggle sidebar
window.addEventListener('keydown', (e) => {
  if (e.altKey && e.key.toLowerCase() === 'b') {
    e.preventDefault();
    const isCollapsed = sidebar.classList.contains('collapsed');
    setSidebarCollapsed(!isCollapsed);
  }
});

// Immersive Focus Reading Mode (Delayed gentle dimming to avoid flickering)
let focusReadingTimer = null;
if (articleScroll && appLayout) {
  articleScroll.addEventListener('mouseenter', () => {
    clearTimeout(focusReadingTimer);
    // 鼠标在中间内容停留 2.5 秒，确认处于深度沉浸阅读时才平滑渐隐两侧
    focusReadingTimer = setTimeout(() => {
      appLayout.classList.add('focus-reading');
    }, 2500);
  });
  articleScroll.addEventListener('mouseleave', () => {
    clearTimeout(focusReadingTimer);
    appLayout.classList.remove('focus-reading');
  });
}

// Custom Markdown Post-Processing with Conflict-Free Placeholder Protection
function formatMarkdown(rawContent) {
  let content = rawContent;
  const compBlocks = [];

  const createCompPlaceholder = (htmlContent) => {
    const id = `QQCOMPBLOCK${compBlocks.length}ZZ`;
    compBlocks.push({ id, html: htmlContent });
    return `\n\n${id}\n\n`;
  };

  // 1. Protect Math formulas from Marked.js markdown mangling (eating \{ \}, _, *, \\)
  const mathTokens = [];
  content = content.replace(/\$\$([\s\S]+?)\$\$/g, (match, formula) => {
    const id = `@@MATH_BLOCK_${mathTokens.length}@@`;
    mathTokens.push({ id, formula, display: true });
    return id;
  });
  content = content.replace(/\$([^\$\n\r]+?)\$/g, (match, formula) => {
    const id = `@@MATH_INLINE_${mathTokens.length}@@`;
    mathTokens.push({ id, formula, display: false });
    return id;
  });

  // Handle Mindmap Blocks (Render with Modern Markmap)
  content = content.replace(/```(?:mermaid\s*\n\s*mindmap|mindmap)\s*\n([\s\S]*?)```/gi, (match, body) => {
    const id = 'mm_' + Math.random().toString(36).substr(2, 9);
    const html = `<div class="markmap-box" id="box_${id}">
          <div class="markmap-header">
            <div class="markmap-header-left">
              <span>本章知识思维导图</span>
            </div>
            <div class="markmap-tools">
              <button class="mm-btn" onclick="zoomMarkmap('${id}', 1.25)">放大 (+)</button>
              <button class="mm-btn" onclick="zoomMarkmap('${id}', 0.8)">缩小 (-)</button>
              <button class="mm-btn" onclick="fitMarkmap('${id}')">居中自适应</button>
              <button class="mm-btn mm-btn-primary" onclick="openMarkmapModal('${id}')">全屏沉浸浏览</button>
            </div>
          </div>
          <div class="markmap-body">
            <svg class="markmap-svg" id="${id}" data-raw="${encodeURIComponent(body.trim())}"></svg>
          </div>
        </div>`;
    return createCompPlaceholder(html);
  });

  // Handle standard mermaid blocks if any
  content = content.replace(/```mermaid\s*\n([\s\S]*?)```/gi, (match, body) => {
    const id = 'mm_' + Math.random().toString(36).substr(2, 9);
    const html = `<div class="markmap-box" id="box_${id}">
          <div class="markmap-header">
            <div class="markmap-header-left">
              <span>本章知识思维导图</span>
            </div>
            <div class="markmap-tools">
              <button class="mm-btn" onclick="zoomMarkmap('${id}', 1.25)">放大 (+)</button>
              <button class="mm-btn" onclick="zoomMarkmap('${id}', 0.8)">缩小 (-)</button>
              <button class="mm-btn" onclick="fitMarkmap('${id}')">居中自适应</button>
              <button class="mm-btn mm-btn-primary" onclick="openMarkmapModal('${id}')">全屏沉浸浏览</button>
            </div>
          </div>
          <div class="markmap-body">
            <svg class="markmap-svg" id="${id}" data-raw="${encodeURIComponent(body.trim())}"></svg>
          </div>
        </div>`;
    return createCompPlaceholder(html);
  });

  // 1.5 Handle ::: concept [name] Component Block (核心概念知识看板)
  content = content.replace(/:::\s*concept\s+([^\r\n]+)[\r\n]+([\s\S]*?):::/gi, (match, rawName, body) => {
    const conceptName = rawName.trim();
    const lines = body.split('\n');
    let badge = '';
    let formula = '';
    let intuition = '';
    let geometry = '';
    let pitfall = '';
    let image = '';

    let currentKey = null;
    let currentValLines = [];

    const commitField = () => {
      if (!currentKey) return;
      const text = currentValLines.join('\n').trim();
      if (currentKey === 'badge') badge = text;
      else if (currentKey === 'formula') formula = text;
      else if (currentKey === 'intuition') intuition = text;
      else if (currentKey === 'geometry') geometry = text;
      else if (currentKey === 'pitfall') pitfall = text;
      else if (currentKey === 'image') image = text;
    };

    for (const line of lines) {
      const fieldMatch = line.match(/^\s*(badge|formula|intuition|geometry|pitfall|image)\s*:\s*(.*)$/i);
      if (fieldMatch) {
        commitField();
        currentKey = fieldMatch[1].toLowerCase();
        currentValLines = [fieldMatch[2]];
      } else if (currentKey) {
        currentValLines.push(line);
      }
    }
    commitField();

    // Auto-register concept into MATH_CONCEPT_CARDS for header chips & hover popover
    if (window.MATH_CONCEPT_CARDS && !window.MATH_CONCEPT_CARDS[conceptName]) {
      const curChap = chaptersData.find(c => c.id === currentChapterId);
      const curChapNum = curChap ? (curChap.chapterNum || (curChap.order && curChap.order !== 999 ? curChap.order : null)) : null;
      window.MATH_CONCEPT_CARDS[conceptName] = {
        chapter: curChapNum,
        title: conceptName,
        badge: badge || '核心概念',
        formula,
        intuition,
        geometry,
        pitfall,
        image
      };
    }

    let formulaHtml = '';
    if (formula) {
      const cleanFormula = formula.replace(/^\$\$|\$\$$/g, '').trim();
      formulaHtml = `<div class="concept-board-formula">$$${cleanFormula}$$</div>`;
    }

    let intuitionHtml = '';
    if (intuition) {
      intuitionHtml = `<div class="concept-board-row concept-board-intuition"><div class="cb-text">${marked.parseInline(intuition)}</div></div>`;
    }

    let geometryHtml = '';
    if (geometry) {
      geometryHtml = `<div class="concept-board-row concept-board-geometry"><div class="cb-text">${marked.parseInline(geometry)}</div></div>`;
    }

    let pitfallHtml = '';
    if (pitfall) {
      pitfallHtml = `<div class="concept-board-row concept-board-pitfall"><div class="cb-text">${marked.parseInline(pitfall)}</div></div>`;
    }

    let imageHtml = '';
    if (image) {
      imageHtml = `<div class="concept-board-img"><img src="${image}" alt="${conceptName}" loading="lazy" /></div>`;
    }

    const html = `<div class="concept-board" id="concept_${encodeURIComponent(conceptName)}">
  <div class="concept-board-header">
    <div class="concept-board-title-group">
      <h3 class="concept-board-title">${conceptName}</h3>
    </div>
    ${badge ? `<span class="concept-board-badge">${badge}</span>` : ''}
  </div>
  ${formulaHtml}
  ${intuitionHtml}
  ${geometryHtml}
  ${pitfallHtml}
  ${imageHtml}
</div>`;

    return createCompPlaceholder(html);
  });

  // 1.6 Handle ::: practice [title] Component Block (极简实战互动组件)
  content = content.replace(/:::\s*practice\s*([^\r\n]*)[\r\n]+([\s\S]*?):::/gi, (match, rawTitle, body) => {
    const practiceTitle = rawTitle.trim() || '典型例题';
    const lines = body.split('\n');
    let question = '';
    let key = '';
    let answer = '';

    let currentKey = null;
    let currentValLines = [];

    const commitField = () => {
      if (!currentKey) return;
      const text = currentValLines.join('\n').trim();
      if (currentKey === 'question') question = text;
      else if (currentKey === 'key') key = text;
      else if (currentKey === 'answer') answer = text;
    };

    for (const line of lines) {
      const fieldMatch = line.match(/^\s*(question|key|answer)\s*:\s*(.*)$/i);
      if (fieldMatch) {
        commitField();
        currentKey = fieldMatch[1].toLowerCase();
        currentValLines = [fieldMatch[2]];
      } else if (currentKey) {
        currentValLines.push(line);
      }
    }
    commitField();

    const parsedQuestion = question ? marked.parse(question).trim() : '';
    const parsedKey = key ? marked.parseInline(key) : '';
    const parsedAnswer = answer ? marked.parse(answer).trim() : '';

    const html = `<div class="practice-box">
  <div class="practice-header">
    <div class="practice-header-left">
      <span class="practice-badge">典型实战</span>
      <span class="practice-title">${practiceTitle}</span>
    </div>
    ${key ? `
    <div class="practice-tip-wrapper">
      <div class="practice-tip-trigger" tabindex="0" role="button" aria-haspopup="true">
        <span class="tip-badge">Tip</span>
        <span class="tip-label">破局提示</span>
      </div>
      <div class="practice-tip-popover">
        <div class="tip-popover-arrow"></div>
        <div class="tip-popover-header">破局思路与关键定理</div>
        <div class="tip-popover-body">${parsedKey}</div>
      </div>
    </div>` : ''}
  </div>
  <div class="practice-body">
    <div class="practice-question">
      <div class="practice-q-label">【设问】</div>
      <div class="practice-q-content">${parsedQuestion}</div>
    </div>
    <div class="answer-box">
      <button class="answer-trigger" type="button">
        <span>点击展开【规范解答与详细步骤】</span>
        <span>查看解答</span>
      </button>
      <div class="answer-content">
        ${parsedAnswer}
      </div>
    </div>
  </div>
</div>`;

    return createCompPlaceholder(html);
  });

  // 1.7 Handle ::: alert [type] [title] Component Block
  content = content.replace(/:::\s*alert\s+(caution|warning|important|tip|note)\s*([^\r\n]*)[\r\n]+([\s\S]*?):::/gi, (match, type, customTitle, body) => {
    const cleanBody = body.trim();
    const typeUpper = type.toUpperCase();
    const typeLower = type.toLowerCase();

    let defaultTitle = '背景说明';
    if (typeUpper === 'TIP') { defaultTitle = '解题技巧与关键窍门'; }
    else if (typeUpper === 'IMPORTANT') { defaultTitle = '核心要点与重点考向'; }
    else if (typeUpper === 'WARNING') { defaultTitle = '易混易错警示'; }
    else if (typeUpper === 'CAUTION') { defaultTitle = '致命避坑指南（隐形杀手）'; }

    const displayTitle = (customTitle && customTitle.trim()) ? customTitle.trim() : defaultTitle;
    const parsedBody = marked.parse(cleanBody).trim();

    const html = `<div class="callout callout-${typeLower}">
  <div class="callout-title"><span>${displayTitle}</span></div>
  <div class="callout-body">${parsedBody}</div>
</div>`;

    return createCompPlaceholder(html);
  });

  // Handle Callout / GitHub Alerts blocks: > [!CAUTION], > [!IMPORTANT], > [!TIP], > [!WARNING], > [!NOTE]
  content = content.replace(/>\s*\[!(CAUTION|WARNING|IMPORTANT|TIP|NOTE)\]\s*([^\n]*)\n((?:[ \t]*>.*\n?)*)/gi, (match, type, customTitle, body) => {
    const cleanBody = body.replace(/^[ \t]*>[ \t]?/gm, '').trim();
    const typeUpper = type.toUpperCase();
    const typeLower = type.toLowerCase();

    let defaultTitle = '背景说明';
    if (typeUpper === 'TIP') { defaultTitle = '解题技巧与关键窍门'; }
    else if (typeUpper === 'IMPORTANT') { defaultTitle = '核心要点与重点考向'; }
    else if (typeUpper === 'WARNING') { defaultTitle = '易混易错警示'; }
    else if (typeUpper === 'CAUTION') { defaultTitle = '致命避坑指南（隐形杀手）'; }

    const displayTitle = (customTitle && customTitle.trim()) ? customTitle.trim() : defaultTitle;
    const parsedBody = marked.parse(cleanBody).trim();

    const html = `<div class="callout callout-${typeLower}">
  <div class="callout-title"><span>${displayTitle}</span></div>
  <div class="callout-body">${parsedBody}</div>
</div>`;

    return createCompPlaceholder(html);
  });


  // Handle GeoGebra Blocks: ```geogebra or ```ggb
  content = content.replace(/```(?:geogebra|ggb)\s*\n([\s\S]*?)```/gi, (match, body) => {
    const id = 'ggb_box_' + Math.random().toString(36).substr(2, 9);
    const html = `<div class="geogebra-container" id="${id}" data-config="${encodeURIComponent(body.trim())}">
          <div class="geogebra-loading">
            <div class="ggb-spinner"></div>
            <div>正在启动 GeoGebra 交互画板...</div>
          </div>
        </div>`;
    return createCompPlaceholder(html);
  });

  // Handle Interactive Venn Diagram Blocks: ```venn
  content = content.replace(/```(?:venn)\s*\n([\s\S]*?)```/gi, (match, body) => {
    const id = 'venn_' + Math.random().toString(36).substr(2, 9);
    const html = `<div class="venn-placeholder" id="${id}" data-config="${encodeURIComponent(body.trim())}"></div>`;
    return createCompPlaceholder(html);
  });

  // Handle Term Items: <div class="term-item">...</div></div>
  content = content.replace(/<div\s+class="term-item">([\s\S]*?)<\/div>\s*<\/div>/gi, (match) => {
    return createCompPlaceholder(match.trim());
  });

  // 2. Parse clean Markdown without raw HTML tags mangling
  let html = marked.parse(content);

  // 3. Restore all Component Blocks intact
  for (const block of compBlocks) {
    const pWrapped = `<p>${block.id}</p>`;
    if (html.includes(pWrapped)) {
      html = html.replace(pWrapped, block.html);
    } else {
      html = html.replaceAll(block.id, block.html);
    }
  }

  // 4. Restore Math formulas intact for KaTeX rendering
  for (const token of mathTokens) {
    const orig = token.display ? `$$${token.formula}$$` : `$${token.formula}$`;
    html = html.replaceAll(token.id, orig);
  }

  return html;
}

// Concept Popover Logic
const popoverCard = document.getElementById('conceptPopoverCard');
let popoverHideTimer = null;

function getConceptCard(text) {
  if (!window.MATH_CONCEPT_CARDS) return null;
  const keys = Object.keys(window.MATH_CONCEPT_CARDS);
  const currentChap = chaptersData.find(c => c.id === currentChapterId);
  const chapNum = currentChap ? (currentChap.chapterNum || (currentChap.order && currentChap.order !== 999 ? currentChap.order : null)) : null;

  // 严格优先：仅匹配归属于当前章节的核心概念（严格实现章节隔离，绝不允许跨章节串联污染）
  for (const k of keys) {
    if (text.includes(k)) {
      const card = window.MATH_CONCEPT_CARDS[k];
      if (!card.chapter || !chapNum || card.chapter === chapNum) {
        return { key: k, ...card };
      }
    }
  }

  // 仅在未指定章节或跨章节查询时才做兜底匹配（若已确定章节，绝不跨章节错乱绑定）
  if (!chapNum) {
    for (const k of keys) {
      if (text.includes(k)) {
        return { key: k, ...window.MATH_CONCEPT_CARDS[k] };
      }
    }
  }
  return null;
}

function showConceptPopover(card, targetEl) {
  if (!card || !popoverCard) return;
  clearTimeout(popoverHideTimer);

  let formulaHtml = '';
  if (card.formula) {
    let renderedFormula = card.formula;
    if (window.katex) {
      try {
        renderedFormula = katex.renderToString(card.formula, { displayMode: true, throwOnError: false });
      } catch (e) {
        renderedFormula = `$$${card.formula}$$`;
      }
    }
    formulaHtml = `<div class="c-pop-formula">${renderedFormula}</div>`;
  }

  let imgHtml = '';
  if (card.image) {
    imgHtml = `<div class="c-pop-img-box"><img src="${card.image}" alt="${card.title}" loading="lazy"></div>`;
  }

  let geoHtml = '';
  if (card.geometry) {
    geoHtml = `<div class="c-pop-geometry"><span class="c-pop-geo-text">${card.geometry}</span></div>`;
  }

  let pitfallHtml = '';
  if (card.pitfall) {
    pitfallHtml = `<div class="c-pop-pitfall"><span class="c-pop-pit-text">${card.pitfall}</span></div>`;
  }

  popoverCard.innerHTML = `
        <div class="c-pop-header">
          <div class="c-pop-title">${card.title}</div>
          <span class="c-pop-badge">${card.badge || '核心概念'}</span>
        </div>
        ${formulaHtml}
        <div class="c-pop-body">${card.intuition || ''}</div>
        ${geoHtml}
        ${pitfallHtml}
        ${imgHtml}
      `;

  if (window.renderMathInElement) {
    renderMathInElement(popoverCard, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '$', right: '$', display: false }
      ],
      throwOnError: false
    });
  }

  popoverCard.classList.add('visible');

  // Smart Positioning: 气泡悬浮时内容严格显示在气泡下方，绝不遮挡气泡本身
  const rect = targetEl.getBoundingClientRect();
  const popRect = popoverCard.getBoundingClientRect();

  const isChip = targetEl.classList.contains('concept-chip');

  let left, top;
  if (isChip) {
    // 气泡：居中对齐并显示在下方
    left = rect.left + (rect.width / 2) - (popRect.width / 2);
    top = rect.bottom + 8;

    // 水平防溢出边界
    if (left < 16) left = 16;
    if (left + popRect.width > window.innerWidth - 16) {
      left = window.innerWidth - popRect.width - 16;
    }
    // 底部如果超出视口，向上翻转至气泡上方
    if (top + popRect.height > window.innerHeight - 15) {
      top = rect.top - popRect.height - 8;
    }
  } else {
    // 侧边栏/大纲链接：显示在目标元素左侧
    left = rect.left - popRect.width - 14;
    if (left < 15) {
      left = rect.right + 14;
    }
    if (left + popRect.width > window.innerWidth - 15) {
      left = window.innerWidth - popRect.width - 15;
    }
    top = rect.top - 12;
    if (top + popRect.height > window.innerHeight - 20) {
      top = window.innerHeight - popRect.height - 20;
    }
    if (top < 70) top = 70;
  }

  popoverCard.style.left = `${left}px`;
  popoverCard.style.top = `${top}px`;
}

function scheduleHidePopover() {
  popoverHideTimer = setTimeout(() => {
    if (popoverCard) popoverCard.classList.remove('visible');
  }, 220);
}

if (popoverCard) {
  popoverCard.addEventListener('mouseenter', () => clearTimeout(popoverHideTimer));
  popoverCard.addEventListener('mouseleave', scheduleHidePopover);
}

// Render Quick Concept Chips Bar in Article & in Header
function renderConceptChipsBar(chapter) {
  if (!window.MATH_CONCEPT_CARDS) return;
  const matchedCards = [];
  const chapNum = chapter.chapterNum || (chapter.order && chapter.order !== 999 ? chapter.order : null);
  const keys = Object.keys(window.MATH_CONCEPT_CARDS);
  for (const k of keys) {
    const card = window.MATH_CONCEPT_CARDS[k];
    // 严格限制章节归属：只展示属于本章的核心概念，彻底杜绝跨章节概念污染
    if (card.chapter && chapNum && card.chapter !== chapNum) {
      continue;
    }
    if (chapter.content.includes(k)) {
      matchedCards.push({ key: k, ...card });
    }
  }

  const headerConceptsBar = document.getElementById('headerConceptsBar');
  const mainTopbar = document.getElementById('mainTopbar');

  if (headerConceptsBar) {
    headerConceptsBar.innerHTML = '';
  }

  if (matchedCards.length === 0) {
    if (mainTopbar) mainTopbar.classList.remove('show-concepts');
    return;
  }

  // 1. In Header: Pure concept chips ONLY (no prefix label, no sparkle icon, rotating multi-colors)
  if (headerConceptsBar) {
    matchedCards.forEach((c, idx) => {
      const chip = document.createElement('span');
      chip.className = `concept-chip color-${idx % 7}`;
      chip.innerHTML = `<span>${c.key}</span>`;
      chip.title = '悬停速查核心概念与几何直观';
      chip.addEventListener('mouseenter', () => showConceptPopover(c, chip));
      chip.addEventListener('mouseleave', scheduleHidePopover);
      headerConceptsBar.appendChild(chip);
    });
  }

  // 2. In Article: Full introductory bar with guide label (no sparkle icon, rotating multi-colors)
  const bar = document.createElement('div');
  bar.className = 'concept-chips-bar';
  bar.innerHTML = `<span class="chips-label">本章核心概念（悬停速查）：</span>`;

  matchedCards.forEach((c, idx) => {
    const chip = document.createElement('span');
    chip.className = `concept-chip color-${idx % 7}`;
    chip.innerHTML = `<span>${c.key}</span>`;
    chip.addEventListener('mouseenter', () => showConceptPopover(c, chip));
    chip.addEventListener('mouseleave', scheduleHidePopover);
    bar.appendChild(chip);
  });

  articleBody.prepend(bar);
}

function loadChapter(chapterId) {
  const chapter = chaptersData.find(c => c.id === chapterId);
  if (!chapter) return;

  currentChapterId = chapterId;
  document.title = `${chapter.title} · 会思考的数学`;

  // Update sidebar active status
  renderChapterList(searchInput.value.trim());

  // Parse and Render Markdown
  articleBody.innerHTML = formatMarkdown(chapter.content);

  // Enhance KaTeX Formulas
  if (window.renderMathInElement) {
    renderMathInElement(articleBody, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '$', right: '$', display: false }
      ],
      throwOnError: false
    });
  }

  // Convert "参考答案与详细解析" into interactive collapsible box
  makeAnswersInteractive();

  // Render Embedded GeoGebra Widgets
  renderGeoGebraWidgets();

  // Render High-End Markmap Mindmaps
  renderMarkmaps();

  // Render Interactive Venn Diagram Widgets
  renderVennWidgets();

  // Render Sticky Concept Chips Bar
  renderConceptChipsBar(chapter);

  // Build Table of Contents with Concept Cards
  buildTOC();

  // Scroll to top & reset header state
  articleScroll.scrollTop = 0;
  if (mainTopbar) mainTopbar.classList.remove('show-concepts');
}

// Interactive Answer Collapsible
function makeAnswersInteractive() {
  const headers = articleBody.querySelectorAll('h3, h2');
  headers.forEach(h => {
    if (h.textContent.includes('参考答案') || h.textContent.includes('答案与解析')) {
      const wrapper = document.createElement('div');
      wrapper.className = 'answer-box';

      const btn = document.createElement('button');
      btn.className = 'answer-trigger';
      btn.innerHTML = `<span>点击展开【${h.textContent}】</span><span>查看解析</span>`;

      const body = document.createElement('div');
      body.className = 'answer-content';

      // Move elements until next H2/H3 or end
      let next = h.nextElementSibling;
      while (next && !['H2', 'H3'].includes(next.tagName)) {
        const current = next;
        next = next.nextElementSibling;
        body.appendChild(current);
      }

      btn.addEventListener('click', () => {
        const isShow = body.classList.toggle('show');
        btn.querySelector('span:last-child').textContent = isShow ? '收起解析' : '查看解析';
      });

      wrapper.appendChild(btn);
      wrapper.appendChild(body);
      h.replaceWith(wrapper);
    }
  });

  // 绑定 ::: practice 组件内部的原生折叠答案按钮
  const practiceTriggers = articleBody.querySelectorAll('.practice-box .answer-trigger');
  practiceTriggers.forEach(btn => {
    if (btn.dataset.bound) return;
    btn.dataset.bound = 'true';
    const body = btn.nextElementSibling;
    if (!body || !body.classList.contains('answer-content')) return;
    btn.addEventListener('click', () => {
      const isShow = body.classList.toggle('show');
      btn.querySelector('span:last-child').textContent = isShow ? '收起解答' : '查看解答';
    });
  });
}

// Build Floating Outline (TOC) with Popover preview & Scrollspy
let activeHeadingIds = [];

function buildTOC() {
  tocNav.innerHTML = '';
  activeHeadingIds = [];
  const headings = articleBody.querySelectorAll('h2, h3');

  let conceptIndex = 1;
  headings.forEach((heading, index) => {
    const headingText = heading.textContent.replace(/^#+\s*/, '').trim();

    // Filter out non-knowledge anchors (e.g. meta titles, step subheadings)
    if (
      headingText.includes('本章知识导航') ||
      headingText.includes('思路点拨') ||
      headingText.includes('规范解答') ||
      headingText.includes('解题策略') ||
      headingText.includes('参考答案') ||
      headingText.includes('答案与解析')
    ) {
      return;
    }

    const anchorId = `toc-heading-${index}`;
    heading.id = anchorId;
    activeHeadingIds.push({ id: anchorId, element: heading });

    const card = getConceptCard(headingText);

    const isH3 = heading.tagName === 'H3';
    const row = document.createElement('div');
    row.className = `toc-item-row ${isH3 ? 'depth-3' : 'depth-2'}`;

    const link = document.createElement('a');
    link.className = `toc-link ${isH3 ? 'depth-3' : 'depth-2'}`;
    link.href = `#${anchorId}`;
    link.setAttribute('data-anchor', anchorId);

    // Truncate or format text cleanly, 去除英文括号注释与历史知识点机械前缀
    let displayText = headingText;
    displayText = displayText.replace(/\s*[（(][A-Za-z0-9\s/&,._\-+]+[）)]/g, '').trim();
    displayText = displayText.replace(/^知识点[一二三四五六七八九十0-9]+[：:]\s*/, '').trim();

    if (!isH3) {
      const numSpan = document.createElement('span');
      numSpan.className = 'toc-num';
      numSpan.textContent = String(conceptIndex++).padStart(2, '0');
      link.appendChild(numSpan);
    } else {
      const dotSpan = document.createElement('span');
      dotSpan.className = 'toc-dot';
      link.appendChild(dotSpan);
    }

    const textSpan = document.createElement('span');
    textSpan.className = 'toc-text';
    textSpan.textContent = displayText;
    link.appendChild(textSpan);

    if (card) {
      link.addEventListener('mouseenter', () => showConceptPopover(card, link));
      link.addEventListener('mouseleave', scheduleHidePopover);
    }

    link.addEventListener('click', (e) => {
      e.preventDefault();
      heading.scrollIntoView({ behavior: 'smooth', block: 'start' });
      history.replaceState(null, null, `#${anchorId}`);
      updateActiveTOCItem(anchorId);
    });

    row.appendChild(link);
    tocNav.appendChild(row);
  });

  // Trigger initial scrollspy calculation
  handleTOCScroll();
}

function updateActiveTOCItem(activeId) {
  const links = tocNav.querySelectorAll('.toc-link');
  links.forEach(l => {
    const match = l.getAttribute('data-anchor') === activeId;
    l.classList.toggle('active', match);
    if (match) {
      // Keep active TOC item visible in viewport
      const panel = document.getElementById('tocPanel');
      if (panel) {
        const linkRect = l.getBoundingClientRect();
        const panelRect = panel.getBoundingClientRect();
        if (linkRect.top < panelRect.top || linkRect.bottom > panelRect.bottom) {
          l.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }
    }
  });
}

// Real-time Scrollspy
let scrollSpyDebounceTimer = null;
function handleTOCScroll() {
  if (!activeHeadingIds.length) return;
  const scrollY = articleScroll.scrollTop;

  let currentActive = activeHeadingIds[0].id;
  for (let i = 0; i < activeHeadingIds.length; i++) {
    const el = activeHeadingIds[i].element;
    // Offset for top navbar/header
    if (el.offsetTop - articleScroll.offsetTop <= scrollY + 120) {
      currentActive = activeHeadingIds[i].id;
    } else {
      break;
    }
  }
  updateActiveTOCItem(currentActive);
}

// Header Floating Concepts Transition on Scroll
function handleHeaderConceptsScroll() {
  const mainTopbar = document.getElementById('mainTopbar');
  const headerConceptsBar = document.getElementById('headerConceptsBar');
  if (!mainTopbar || !headerConceptsBar) return;
  if (!headerConceptsBar.hasChildNodes()) {
    mainTopbar.classList.remove('show-concepts');
    return;
  }
  const scrollY = articleScroll.scrollTop;
  if (scrollY > 70) {
    mainTopbar.classList.add('show-concepts');
  } else {
    mainTopbar.classList.remove('show-concepts');
  }
}

articleScroll.addEventListener('scroll', () => {
  if (scrollSpyDebounceTimer) cancelAnimationFrame(scrollSpyDebounceTimer);
  scrollSpyDebounceTimer = requestAnimationFrame(() => {
    handleTOCScroll();
    handleHeaderConceptsScroll();
  });
});

// Render Embedded GeoGebra Widgets in Article
function renderGeoGebraWidgets() {
  const containers = articleBody.querySelectorAll('.geogebra-container');
  containers.forEach((container, idx) => {
    const rawConfig = decodeURIComponent(container.getAttribute('data-config') || '');
    let appName = 'graphing';
    let height = 440;
    let showAlgebraInput = true;
    let showToolBar = false;
    let commands = [];

    if (rawConfig.includes('appName:') || rawConfig.includes('commands:')) {
      const lines = rawConfig.split('\n');
      let inCommands = false;
      for (let line of lines) {
        const trimmed = line.trim();
        if (trimmed.startsWith('appName:')) {
          appName = trimmed.split(':')[1].trim();
        } else if (trimmed.startsWith('height:')) {
          height = parseInt(trimmed.split(':')[1].trim(), 10) || 440;
        } else if (trimmed.startsWith('toolbar:')) {
          showToolBar = trimmed.split(':')[1].trim() === 'true';
        } else if (trimmed.startsWith('algebra:')) {
          showAlgebraInput = trimmed.split(':')[1].trim() === 'true';
        } else if (trimmed.startsWith('commands:')) {
          inCommands = true;
        } else if (inCommands) {
          if (trimmed.startsWith('-')) {
            commands.push(trimmed.replace(/^-\s*/, '').trim());
          } else if (trimmed && !trimmed.includes(':')) {
            commands.push(trimmed);
          }
        }
      }
    } else {
      const lines = rawConfig.split('\n');
      for (let line of lines) {
        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith('#')) {
          commands.push(trimmed);
        }
      }
    }

    container.style.height = height + 'px';
    const innerId = 'applet_holder_' + idx + '_' + Math.random().toString(36).substr(2, 6);
    container.innerHTML = `<div id="${innerId}" style="width:100%;height:100%;"></div>`;

    if (window.GGBApplet) {
      const params = {
        "id": innerId,
        "appName": appName,
        "width": container.clientWidth || 760,
        "height": height,
        "showToolBar": showToolBar,
        "showAlgebraInput": showAlgebraInput,
        "showMenuBar": false,
        "showResetIcon": true,
        "enableLabelDrags": false,
        "enableShiftDragZoom": true,
        "enableRightClick": false,
        "errorDialogsActive": false,
        "useBrowserForJS": false,
        "scaleContainerClass": "geogebra-container",
        "appletOnLoad": function (api) {
          if (commands && commands.length) {
            commands.forEach(cmd => {
              try {
                api.evalCommand(cmd);
              } catch (e) {
                console.warn('GeoGebra command error:', cmd, e);
              }
            });
          }
        }
      };
      const applet = new GGBApplet(params, true);
      applet.inject(innerId);
    } else {
      container.innerHTML = '<div class="geogebra-loading">GeoGebra Web 脚本加载中，请稍候...</div>';
    }
  });
}

// GeoGebra Drawer Logic (随堂草稿与函数画板)
const openDrawerBtn = document.getElementById('openDrawerBtn');
const closeDrawerBtn = document.getElementById('closeDrawerBtn');
const drawerOverlay = document.getElementById('drawerOverlay');
const ggbDrawer = document.getElementById('ggbDrawer');
const drawerGgbContainer = document.getElementById('drawerGgbContainer');
const modeBtns = document.querySelectorAll('.ggb-mode-btn');

let drawerApplet = null;
let currentDrawerMode = 'graphing';

function initDrawerApplet(mode = 'graphing') {
  currentDrawerMode = mode;
  drawerGgbContainer.innerHTML = '<div id="drawer_ggb_holder" style="width:100%;height:100%;"></div>';
  if (window.GGBApplet) {
    const params = {
      "id": "drawer_applet_instance",
      "appName": mode,
      "width": drawerGgbContainer.clientWidth || 700,
      "height": drawerGgbContainer.clientHeight || (window.innerHeight - 70),
      "showToolBar": true,
      "showAlgebraInput": true,
      "showMenuBar": false,
      "showResetIcon": true,
      "enableShiftDragZoom": true
    };
    drawerApplet = new GGBApplet(params, true);
    drawerApplet.inject('drawer_ggb_holder');
  }
}

if (openDrawerBtn) {
  openDrawerBtn.addEventListener('click', () => {
    ggbDrawer.classList.add('open');
    drawerOverlay.classList.add('open');
    if (!drawerApplet) {
      setTimeout(() => initDrawerApplet(currentDrawerMode), 200);
    }
  });
}

function closeDrawer() {
  ggbDrawer.classList.remove('open');
  drawerOverlay.classList.remove('open');
}

if (closeDrawerBtn) closeDrawerBtn.addEventListener('click', closeDrawer);
if (drawerOverlay) drawerOverlay.addEventListener('click', closeDrawer);

modeBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    modeBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const mode = btn.getAttribute('data-mode');
    initDrawerApplet(mode);
  });
});

// Keyboard Shortcuts (Ctrl+K to search)
window.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
    e.preventDefault();
    searchInput.focus();
  }
});

// Initializer
window.addEventListener('DOMContentLoaded', () => {
  localStorage.removeItem('math_reader_theme');
  document.documentElement.removeAttribute('data-theme');

  // Restore Sidebar Collapsed Preference
  applySidebarInitialState();

  // Initialize Mermaid Engine with Vibrant Modern Palette
  // Check URL Hash or Default to Chapter 1 of Senior Math
  let initialId = window.location.hash.slice(1);
  const target = chaptersData.find(c => c.id === initialId);

  if (target) {
    currentStage = target.categoryId;
    stageTabs.forEach(t => t.classList.toggle('active', t.getAttribute('data-stage') === currentStage));
    loadChapter(target.id);
  } else {
    const defaultChap = chaptersData.find(c => c.categoryId === 'senior');
    if (defaultChap) {
      loadChapter(defaultChap.id);
    }
  }
});

// ==========================================
// High-End Markmap Mindmap Engine (D3-powered)
// ==========================================
const markmapInstances = {};
let modalMarkmapInstance = null;
let activeModalData = null;

/**
 * Smart Tree Parser: converts indent-based mindmap syntax or Mermaid mindmap into Markmap Node tree
 */
function parseMindmapToTree(rawText) {
  const lines = rawText.split('\n');
  let root = null;
  const stack = []; // { indent, node }

  for (let line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed === 'mindmap') continue;

    // Count leading spaces for indentation level
    const indentMatch = line.match(/^(\s*)/);
    const indent = indentMatch ? indentMatch[1].length : 0;

    // Clean node content (strip Mermaid root((Title)) / [Title] delimiters)
    let content = trimmed;
    const rootDelim = content.match(/^(?:root)?\(\((.+?)\)\)$/) || content.match(/^(?:root)?\[(.+?)\]$/);
    if (rootDelim) {
      content = rootDelim[1];
    }

    const node = { content, children: [] };

    if (!root) {
      root = node;
      stack.push({ indent: -1, node });
      continue;
    }

    while (stack.length > 1 && stack[stack.length - 1].indent >= indent) {
      stack.pop();
    }

    const parent = stack[stack.length - 1].node;
    parent.children.push(node);
    stack.push({ indent, node });
  }

  return root || { content: '本章知识思维导图', children: [] };
}

/**
 * Render all Markmaps on page
 */
function renderMarkmaps() {
  if (!window.markmap || !window.markmap.Markmap) {
    console.warn('Markmap library not loaded yet');
    return;
  }

  const svgEls = articleBody.querySelectorAll('.markmap-svg');
  svgEls.forEach(svg => {
    const id = svg.id;
    const raw = decodeURIComponent(svg.getAttribute('data-raw') || '');
    if (!raw) return;

    const treeData = parseMindmapToTree(raw);
    try {
      // Dispose previous instance if exists
      if (markmapInstances[id] && markmapInstances[id].destroy) {
        markmapInstances[id].destroy();
      }

      const mm = window.markmap.Markmap.create(svg, {
        autoFit: true,
        duration: 350,
        zoom: true,
        pan: true,
        color: (node) => {
          const palette = ['#2563eb', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4'];
          return palette[(node.depth || 0) % palette.length];
        }
      }, treeData);

      markmapInstances[id] = { mm, treeData };
      setTimeout(() => mm.fit(), 150);
    } catch (e) {
      console.error('Markmap render error:', e);
    }
  });
}

// Markmap Interactive Tool Functions
window.zoomMarkmap = function (id, factor) {
  const item = markmapInstances[id];
  if (item && item.mm) {
    item.mm.rescale(factor);
  }
};

window.fitMarkmap = function (id) {
  const item = markmapInstances[id];
  if (item && item.mm) {
    item.mm.fit();
  }
};

// Fullscreen Modal for Markmap
window.openMarkmapModal = function (id) {
  const item = markmapInstances[id];
  const modal = document.getElementById('mindmapModal');
  const modalSvg = document.getElementById('modalMarkmapSvg');
  if (!item || !modal || !modalSvg) return;

  activeModalData = item.treeData;
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';

  // Re-create modal Markmap with full viewport dimensions
  setTimeout(() => {
    try {
      if (modalMarkmapInstance && modalMarkmapInstance.destroy) {
        modalMarkmapInstance.destroy();
      }
      modalMarkmapInstance = window.markmap.Markmap.create(modalSvg, {
        autoFit: true,
        duration: 350,
        zoom: true,
        pan: true,
        color: (node) => {
          const palette = ['#2563eb', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4'];
          return palette[(node.depth || 0) % palette.length];
        }
      }, activeModalData);
      modalMarkmapInstance.fit();
    } catch (e) {
      console.error('Modal Markmap create error:', e);
    }
  }, 100);
};

function closeMindmapModal() {
  const modal = document.getElementById('mindmapModal');
  if (modal) {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const modalZoomInBtn = document.getElementById('modalZoomInBtn');
  const modalZoomOutBtn = document.getElementById('modalZoomOutBtn');
  const modalFitBtn = document.getElementById('modalFitBtn');

  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeMindmapModal);

  if (modalZoomInBtn) {
    modalZoomInBtn.addEventListener('click', () => {
      if (modalMarkmapInstance) modalMarkmapInstance.rescale(1.25);
    });
  }

  if (modalZoomOutBtn) {
    modalZoomOutBtn.addEventListener('click', () => {
      if (modalMarkmapInstance) modalMarkmapInstance.rescale(0.8);
    });
  }

  if (modalFitBtn) {
    modalFitBtn.addEventListener('click', () => {
      if (modalMarkmapInstance) modalMarkmapInstance.fit();
    });
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMindmapModal();
  });
});

// =======================================================
// 现代化交互式韦恩图组件引擎 (Interactive Venn Diagram Engine)
// =======================================================
function renderVennWidgets() {
  const containers = articleBody.querySelectorAll('.venn-placeholder');
  containers.forEach(container => {
    const rawConfig = decodeURIComponent(container.getAttribute('data-config') || '');
    let title = '集合基本运算交互韦恩图（Venn Diagram）';
    let labelA = '集合 A';
    let labelB = '集合 B';
    let labelU = '全集 U (Universe)';

    const lines = rawConfig.split('\n');
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.startsWith('title:')) title = trimmed.substring(6).trim();
      if (trimmed.startsWith('setA:')) labelA = trimmed.substring(5).trim();
      if (trimmed.startsWith('setB:')) labelB = trimmed.substring(5).trim();
      if (trimmed.startsWith('universe:')) labelU = trimmed.substring(9).trim();
    }

    const card = document.createElement('div');
    card.className = 'venn-card';

    card.innerHTML = `
      <div class="venn-header">
        <div class="venn-title">
          <span>${title}</span>
        </div>
        <div class="venn-toolbar">
          <button class="venn-btn active" data-mode="explore">自由探索</button>
          <button class="venn-btn" data-mode="intersection">交集 A ∩ B</button>
          <button class="venn-btn" data-mode="union">并集 A ∪ B</button>
          <button class="venn-btn" data-mode="compA">补集 ∁_U A</button>
          <button class="venn-btn" data-mode="compB">补集 ∁_U B</button>
        </div>
      </div>
      <div class="venn-canvas-wrapper">
        <div class="venn-tooltip" id="vennTip_${container.id}">
          <div class="venn-tooltip-title"></div>
          <div class="venn-tooltip-body"></div>
        </div>
        <svg class="venn-svg" viewBox="0 0 600 320">
          <defs>
            <linearGradient id="gradA_${container.id}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#3b82f6" stop-opacity="0.35"/>
              <stop offset="100%" stop-color="#2563eb" stop-opacity="0.45"/>
            </linearGradient>
            <linearGradient id="gradB_${container.id}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#10b981" stop-opacity="0.35"/>
              <stop offset="100%" stop-color="#059669" stop-opacity="0.45"/>
            </linearGradient>
            <linearGradient id="gradInter_${container.id}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#6366f1" stop-opacity="0.75"/>
              <stop offset="100%" stop-color="#8b5cf6" stop-opacity="0.85"/>
            </linearGradient>
          </defs>

          <!-- 1. 全集 U 矩形大背景 -->
          <rect class="venn-slice" data-part="universe" x="12" y="12" width="576" height="296" rx="12"
                fill="#f8fafc" stroke="#94a3b8" stroke-width="1.8" stroke-dasharray="6,4" />
          <text x="32" y="42" font-size="13" font-weight="700" fill="#64748b">
            ${labelU}
          </text>

          <!-- 2. 仅属于集合 A (左月牙区域 A \\ B) -->
          <path class="venn-slice" data-part="onlyA"
                d="M 300,81.35 A 95,95 0 1,0 300,228.65 A 95,95 0 0,0 300,81.35 Z"
                fill="url(#gradA_${container.id})" stroke="#2563eb" stroke-width="2" />

          <!-- 3. 仅属于集合 B (右月牙区域 B \\ A) -->
          <path class="venn-slice" data-part="onlyB"
                d="M 300,81.35 A 95,95 0 0,0 300,228.65 A 95,95 0 1,0 300,81.35 Z"
                fill="url(#gradB_${container.id})" stroke="#059669" stroke-width="2" />

          <!-- 4. 核心交集重叠区域 (A ∩ B) -->
          <path class="venn-slice" data-part="inter"
                d="M 300,81.35 A 95,95 0 0,1 300,228.65 A 95,95 0 0,1 300,81.35 Z"
                fill="url(#gradInter_${container.id})" stroke="#4338ca" stroke-width="2.2" />

          <!-- 标注文字 -->
          <text x="210" y="158" text-anchor="middle" font-size="15" font-weight="700" fill="#1e40af" pointer-events="none">
            ${labelA}
          </text>
          <text x="390" y="158" text-anchor="middle" font-size="15" font-weight="700" fill="#065f46" pointer-events="none">
            ${labelB}
          </text>
          <text x="300" y="158" text-anchor="middle" font-size="13" font-weight="800" fill="#ffffff" pointer-events="none" filter="drop-shadow(0 1px 3px rgba(0,0,0,0.5))">
            A ∩ B
          </text>
        </svg>
      </div>
      <div class="venn-info-panel">
        <div class="venn-info-formula">
          <span class="venn-info-badge" id="infoBadge_${container.id}">自由探索模式</span>
          <span id="infoTitle_${container.id}">鼠标悬停于图上任意区域，即可查看详细概念与特征</span>
        </div>
        <div class="venn-info-desc" id="infoDesc_${container.id}">
          把鼠标悬停在左侧蓝色区、中间紫色重叠区、右侧绿色区或外围全集虚线框上体验！
        </div>
      </div>
    `;

    container.replaceWith(card);

    // Bind Tooltip & Hover Logic
    const tooltip = card.querySelector('.venn-tooltip');
    const tipTitle = tooltip.querySelector('.venn-tooltip-title');
    const tipBody = tooltip.querySelector('.venn-tooltip-body');
    const canvasWrapper = card.querySelector('.venn-canvas-wrapper');
    const slices = card.querySelectorAll('.venn-slice');
    const buttons = card.querySelectorAll('.venn-btn');
    const infoBadge = card.querySelector(`#infoBadge_${container.id}`);
    const infoTitle = card.querySelector(`#infoTitle_${container.id}`);
    const infoDesc = card.querySelector(`#infoDesc_${container.id}`);

    const descriptions = {
      onlyA: {
        title: '仅属于集合 A 的部分 (差集 A \\ B)',
        badge: '单属于 A',
        body: '只属于集合 A、完全不含集合 B 任何元素的部分。公式：{x | x ∈ A 且 x ∉ B}。'
      },
      inter: {
        title: '核心交集 (A ∩ B)',
        badge: '交集运算',
        body: '我和你共同拥有的公共元素。两边都必须满足（逻辑词：并且 / and）。'
      },
      onlyB: {
        title: '仅属于集合 B 的部分 (差集 B \\ A)',
        badge: '单属于 B',
        body: '只属于集合 B、完全不含集合 A 任何元素的部分。公式：{x | x ∈ B 且 x ∉ A}。'
      },
      universe: {
        title: '全集外部区域 (补集 ∁_U (A ∪ B))',
        badge: '全集外围',
        body: '既不在集合 A 也不在集合 B 中的广大外部区域。'
      }
    };

    slices.forEach(slice => {
      slice.addEventListener('mousemove', (e) => {
        const part = slice.getAttribute('data-part');
        const d = descriptions[part];
        if (!d) return;

        tipTitle.textContent = d.title;
        tipBody.textContent = d.body;

        const rect = canvasWrapper.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        tooltip.style.left = `${x}px`;
        tooltip.style.top = `${y}px`;
        tooltip.classList.add('visible');

        infoBadge.textContent = d.badge;
        infoTitle.textContent = d.title;
        infoDesc.textContent = d.body;
      });

      slice.addEventListener('mouseleave', () => {
        tooltip.classList.remove('visible');
      });
    });

    // Toolbar Mode Buttons Click
    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        buttons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const mode = btn.getAttribute('data-mode');

        slices.forEach(s => {
          s.classList.remove('highlight', 'dimmed');
        });

        if (mode === 'explore') {
          infoBadge.textContent = '自由探索模式';
          infoTitle.textContent = '鼠标悬停于图上任意区域，即可查看详细概念与特征';
          infoDesc.textContent = '把鼠标悬停在左侧蓝色区、中间紫色重叠区、右侧绿色区或外围全集虚线框上体验！';
        } else if (mode === 'intersection') {
          slices.forEach(s => {
            if (s.getAttribute('data-part') === 'inter') s.classList.add('highlight');
            else s.classList.add('dimmed');
          });
          infoBadge.textContent = '交集运算 A ∩ B';
          infoTitle.textContent = '公共元素交集重叠区域';
          infoDesc.textContent = '两集合必须共同拥有才算数。严谨定义：A ∩ B = {x | x ∈ A 且 x ∈ B}。';
        } else if (mode === 'union') {
          slices.forEach(s => {
            if (s.getAttribute('data-part') === 'universe') s.classList.add('dimmed');
            else s.classList.add('highlight');
          });
          infoBadge.textContent = '并集运算 A ∪ B';
          infoTitle.textContent = '两集合全部元素合并';
          infoDesc.textContent = '两个集合全部合并，重复的元素只保留一份（互异性）。严谨定义：A ∪ B = {x | x ∈ A 或 x ∈ B}。';
        } else if (mode === 'compA') {
          slices.forEach(s => {
            const p = s.getAttribute('data-part');
            if (p === 'universe' || p === 'onlyB') s.classList.add('highlight');
            else s.classList.add('dimmed');
          });
          infoBadge.textContent = '补集 ∁_U A';
          infoTitle.textContent = '全集中属于集合 A 之外的元素';
          infoDesc.textContent = '在全集 U 中抠除掉集合 A 之后剩下的全部区域。严谨定义：∁_U A = {x | x ∈ U 且 x ∉ A}。';
        } else if (mode === 'compB') {
          slices.forEach(s => {
            const p = s.getAttribute('data-part');
            if (p === 'universe' || p === 'onlyA') s.classList.add('highlight');
            else s.classList.add('dimmed');
          });
          infoBadge.textContent = '补集 ∁_U B';
          infoTitle.textContent = '全集中属于集合 B 之外的元素';
          infoDesc.textContent = '在全集 U 中抠除掉集合 B 之后剩下的全部区域。严谨定义：∁_U B = {x | x ∈ U 且 x ∉ B}。';
        }
      });
    });
  });
}
