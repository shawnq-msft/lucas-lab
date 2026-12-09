const find = (selector) => document.querySelector(selector);
const validId = (id) => typeof id === "string" && id.length > 0 && !/[^A-Za-z0-9_-]/.test(id);
const searchText = (text) => text.normalize("NFKC").toLowerCase();

async function loadCatalog() {
  const response = await fetch("catalog.json");
  if (!response.ok) throw new Error("Catalog request failed");
  const rows = await response.json();
  if (!Array.isArray(rows)) throw new Error("Catalog must be an array");
  const games = new Map();
  for (const row of rows) {
    if (!validId(row?.id) || typeof row.title !== "string" || !row.title.trim() ||
        typeof row.description !== "string" || !row.description.trim() || games.has(row.id)) continue;
    games.set(row.id, row);
  }
  return games;
}

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

async function showLibrary() {
  const status = find("#catalog-status");
  const search = find("#game-search");
  const list = find("#game-list");
  status.textContent = "正在整理游戏书架…";
  const games = await loadCatalog();
  if (!games.size) {
    status.textContent = "书架上暂时没有游戏，可以晚点再来看看。";
    return;
  }
  const tiles = Array.from(games.values(), (game, index) => {
    const tile = element("li", undefined, "game-ticket");
    const number = element("span", String(index + 1).padStart(2, "0"), "ticket-number");
    number.setAttribute("aria-hidden", "true");
    const title = element("h3", game.title);
    const desc = element("p", game.description);
    const link = element("a", "开始玩 →");
    link.href = `play.html?id=${encodeURIComponent(game.id)}`;
    link.setAttribute("aria-label", `开始玩：${game.title}`);
    const picture = element("picture", undefined, "ticket-cover");
    const portrait = element("source");
    portrait.media = "(max-width: 38rem)";
    portrait.srcset = `covers/${game.id}-portrait.webp`;
    const art = element("img");
    art.src = `covers/${game.id}-wide.webp`;
    art.alt = ""; // Title immediately follows the decorative publisher art.
    art.loading = index < 3 ? "eager" : "lazy";
    art.decoding = "async";
    picture.append(portrait, art);
    tile.append(picture, number, title, desc, link);
    return { tile, text: searchText(`${game.title} ${game.description} ${game.id}`) };
  });
  list.append(...tiles.map(({ tile }) => tile));

  function filter() {
    const terms = searchText(search.value).trim().split(/\s+/u).filter(Boolean);
    let shown = 0;
    for (const { tile, text } of tiles) {
      tile.hidden = !terms.every((term) => text.includes(term));
      if (!tile.hidden) shown++;
    }
    status.textContent = shown ? `找到 ${shown} 款游戏（共 ${games.size} 款）` : "没有找到匹配的游戏，试试更短的关键词。";
  }
  search.disabled = false;
  search.addEventListener("input", filter);
  filter();
}

async function showPlayer() {
  const status = find("#play-status");
  const params = new URLSearchParams(location.search);
  const ids = params.getAll("id");
  const id = ids[0];
  const notFound = "找不到这款游戏，请回游戏书架重新挑一款。";
  if (ids.length !== 1 || !validId(id)) {
    status.textContent = notFound;
    return;
  }
  status.textContent = "正在查找这款游戏…";
  const game = (await loadCatalog()).get(id);
  if (!game) {
    status.textContent = notFound;
    return;
  }
  document.title = `${game.title} · AGX 游戏游乐馆`;
  find("#game-title").textContent = game.title;
  const description = find("#game-description");
  description.textContent = game.description;
  description.hidden = false;
  find("#play-hint").hidden = false;
  const frame = find("#game-frame");
  frame.title = `${game.title} · 游戏画面`;
  const restart = find("#restart-game");
  // Use the real document URL: relative classic scripts, images and styles
  // resolve inside the bundle even though the frame has an opaque origin.
  const gameUrl = `games/${encodeURIComponent(id)}/index.html?lang=zh-CN`;
  function startGame() {
    frame.src = gameUrl;
  }
  startGame();
  restart.addEventListener("click", startGame);
  status.textContent = "";
  frame.hidden = false;
  restart.hidden = false;
}

const player = document.body.dataset.page === "player";
(player ? showPlayer() : showLibrary()).catch(() => {
  find(player ? "#play-status" : "#catalog-status").textContent = "暂时读不到游戏目录，请稍后刷新再试。";
});
