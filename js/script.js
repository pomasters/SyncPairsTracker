/*-----------------------------------------------------------------------------
	DATA (json files)
-----------------------------------------------------------------------------*/

import MASTER from "./syncpairs.json" with { type: "json" };
import EGGS from "./eggs.json" with { type: "json" };
import NEWS from "./news.json" with { type: "json" };
import ITEMS from "./items.json" with { type: "json" };

const { VERSION, SYNCPAIRS } = MASTER;


/*-----------------------------------------------------------------------------
	CONSTANTS (images, orders, mappings)
-----------------------------------------------------------------------------*/

const SYNC_LEVEL_IMGS = ["images/1.png","images/2.png","images/3.png","images/4.png","images/5.png"];
const SYNC_STAR_IMGS = ["images/star/1.png","images/star/2.png","images/star/3.png","images/star/4.png","images/star/5.png"];
const SEPARATOR_STAR_IMGS = ["images/star1.png","images/star2.png","images/star3.png","images/star4.png","images/star5.png","images/star6ex.png"];
const SYNC_FAV_IMGS = ["images/favoriteG.png","images/favoriteL.png","images/favoriteY.png","images/favoriteO.png","images/favoriteM.png","images/favoriteR.png","images/favoriteP.png","images/favoriteV.png","images/favoriteW.png","images/favoriteD.png","images/favoriteB.png","images/favoriteC.png"];
const SYNC_GRID_IMGS = ["images/grid60.png","images/grid62.png","images/grid64.png","images/grid66.png","images/grid68.png","images/grid70_2.png"];
const SYNC_SUPERAWAKENING_IMGS = ["images/1_2.png","images/2_2.png","images/3_2.png","images/4_2.png","images/5_2.png"];
const TYPES_ORDER = {"normal":"01","fire":"02","water":"03","electric":"04","grass":"05","ice":"06","fighting":"07","poison":"08","ground":"09","flying":"10","psychic":"11","bug":"12","rock":"13","ghost":"14","dragon":"15","dark":"16","steel":"17","fairy":"18"};
const ROLES_ORDER = {"":"10","strike (physical)":"01","strike (special)":"01","tech":"02","support":"03","sprint":"04","field":"05","multi":"06"};
const REGIONS_ORDER = {"pasio":"99","kanto":"01","johto":"02","hoenn":"03","sinnoh":"04","unova":"05","kalos":"06","alola":"07","galar":"08","paldea":"09"};
const ACQUISITION_ORDER = {"spotlight scout / general pool":"01","poké fair scout":"02","master fair scout":"03","seasonal scout":"04","special costume scout":"05","variety scout":"06","main story: pml arc":"07","legendary adventures":"08","event reward":"09","battle points exchange":"10","trainer lodge exchange":"11","mix scout":"12", "training ticket exchange":"13", "arc suit fair scout":"14", "gym scout":"15", "ex master fair scout":"16", "ex fair scout":"17"};
const SYNC_ROLE_IMGS = {"strike (physical)": ["images/role_ex_strike_1.png","images/role_ex_strike_2.png"],"strike (special)": ["images/role_ex_strike_1.png","images/role_ex_strike_2.png"],"tech": ["images/role_ex_tech_1.png","images/role_ex_tech_2.png"],"support": ["images/role_ex_support_1.png","images/role_ex_support_2.png"],"sprint": ["images/role_ex_sprint_1.png","images/role_ex_sprint_2.png"],"field": ["images/role_ex_field_1.png","images/role_ex_field_2.png"], "multi": ["images/role_multi.png"], "strike<>tech<>support": ["images/role_egg.png"]};
const SORT_ID_TO_INFO_SELECTOR = {"sortByDexNumber": ".infoDexNum", "sortByPokemonNumber": ".infoPokemonNum", "sortByTrainer": ".infoTrainerName", "sortByStar": ".syncStar", "sortByRole": ".infoSyncPairRole", "sortByRoleEX": ".infoSyncPairRoleEX", "sortByType": ".infoPokemonType", "sortByWeakness": ".infoPokemonWeak", "sortByRegion": ".infoSyncPairRegion", "sortByDate": ".infoReleaseDate", "sortBySyncLevel": ".syncLevel", "sortBySyncSuperawakening": ".syncLevel2", "sortBySelected": ".selected", "sortByFavorite": ".syncFav", "sortByAcquisition": ".infoSyncPairAcquisition", "sortByGrid": ".syncGrid", "sortByEXRoleUnlock": ".syncRoleEX", "sortByRoleCombi": ".infoSyncPairRoleCombi"};
const ROLE_COMBIS = {"strike,":"N/A","strike,strike":"1111","strike,tech":"1221","strike,support":"1331","strike,sprint":"1441","strike,field":"1551","strike,multi":"6116","tech,":"N/A","tech,tech":"2222","tech,strike":"1221","tech,support":"2332","tech,sprint":"2442","tech,field":"2552","tech,multi":"6226","support,":"N/A","support,support":"3333","support,strike":"1331","support,tech":"2332","support,sprint":"3443","support,field":"3553","support,multi":"6336","sprint,":"N/A","sprint,sprint":"4444","sprint,strike":"1441","sprint,tech":"2442","sprint,support":"3443","sprint,field":"4554","sprint,multi":"6446","field,":"N/A","field,field":"5555","field,strike":"1551","field,tech":"2552","field,support":"3553","field,sprint":"4554","field,multi":"6556","multi,":"N/A","multi,multi":"6666","multi,strike":"6116","multi,tech":"6226","multi,support":"6336","multi,sprint":"6446","multi,field":"6556"};
const LEVEL_MAPPING = [1,2,3,4,5,5,5,5,5,5];

const DATE_NOW = new Date();

const DEFAULT_FAV_VALUES = Array(SYNC_FAV_IMGS.length).fill("0").join(""); // 00000000


/*-----------------------------------------------------------------------------
	STATE OF THE PAGE (cards currently displayed)
-----------------------------------------------------------------------------*/

let eggMode = document.getElementById("btnEggs").classList.contains("btnEggsON");

/* Data of the cards currently displayed (sync pairs or eggs).
   The card data-id="i" shows pairsData[i]; pairStates[i] is its user state and the
   single source of truth: the DOM is only rendered from it. */
let pairsData = [];
let pairStates = [];
let pairCards = [];
let pairInfos = [];            // static values of each pair (computed once)
let pairInfosHTML = [];       // static ".syncInfos" html of each card
let searchTextCache = [];      // cached text used by search(), null when it must be rebuilt
let statTagsCache = [];       // cached stat/target tags used by search()
const expandedFavs = new Set(); // cards whose 12 hearts are rendered (heart picker opened once)

const KIND_BY_SELECTOR = {".syncStar": "star", ".syncFav": "fav", ".syncLevel": "level", ".syncImages": "image", ".syncGrid": "grid", ".syncRoleEX": "roleEX"};

const cardIndex = card => parseInt(card.dataset.id);


/*-----------------------------------------------------------------------------
	UTILITIES
-----------------------------------------------------------------------------*/

/* text inserted with innerHTML */
const escapeHTML = text => String(text).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"})[c]);

/* "Secondary action": right click, or long press on a touch screen (any device, no user agent detection).
   Some browsers (Android) send both events for the same long press: the second one is ignored.
   handler(e) returns the function to run, or null when the event target is not concerned. */
let lastPointerType = "mouse";
document.addEventListener("pointerdown", e => { lastPointerType = e.pointerType; }, true);

function addSecondaryActionListener(element, handler) {
	const lastHandled = { "contextmenu": 0, "long-press": 0 };

	const listener = e => {
		if(e.type === "long-press" && lastPointerType === "mouse") return;

		const action = handler(e);
		if(!action) return;

		if(e.type === "contextmenu") {
			e.preventDefault();
			e.stopPropagation();
		}

		const otherType = e.type === "contextmenu" ? "long-press" : "contextmenu";
		if(Date.now() - lastHandled[otherType] < 2000) return;

		lastHandled[e.type] = Date.now();
		action();
	};

	element.addEventListener("contextmenu", listener);
	element.addEventListener("long-press", listener);
}


/*-----------------------------------------------------------------------------
	CARDS: html generation
-----------------------------------------------------------------------------*/

function generatePairsHTML(pairs) {
	pairsData = pairs;
	pairStates = pairs.map(readStateFromLocalStorage);
	pairInfos = pairs.map(computeInfos);
	pairInfosHTML = pairs.map((pair, i) => generateInfosHTML(i));
	searchTextCache = pairs.map(() => null);
	statTagsCache = pairs.map(() => null);
	expandedFavs.clear();

	const container = document.getElementById("syncPairs");
	container.classList.toggle("modeEgg", eggMode);
	container.innerHTML = pairs.map((pair, i) => generatePairHTML(i, generateImagesPairHTML(i, false))).join("");

	pairCards = Array.from(container.getElementsByClassName("syncPair"));
}

function computeInfos(pair) {
	return {
		roleCombi: "roleCombi" + ROLE_COMBIS[pair.syncPairRole.toLowerCase().split(" ")[0]+","+pair.syncPairRoleEX.toLowerCase().split(" ")[0]],
		releaseDate: `${new Date(pair.releaseDate*1000).toLocaleDateString("sv-SE")} ${pair.version}`,
		datamine: pair.releaseDate*1000 > DATE_NOW.getTime(),
		tagsText: withDerivedStatTags(pair.tags).join(", "),
		order: {
			infoPokemonType: `${TYPES_ORDER[pair.pokemonType.toLowerCase()]}`,
			infoPokemonWeak: `${TYPES_ORDER[pair.pokemonWeak.toLowerCase()]}`,
			infoSyncPairRole: `${ROLES_ORDER[pair.syncPairRole.toLowerCase()]}`,
			infoSyncPairRoleEX: `${ROLES_ORDER[pair.syncPairRoleEX.toLowerCase()]}`,
			infoSyncPairAcquisition: `${ACQUISITION_ORDER[pair.syncPairAcquisition.toLowerCase()]}`,
			infoSyncPairRegion: `${REGIONS_ORDER[pair.syncPairRegion.toLowerCase()]}`
		}
	};
}

function generatePairHTML(i, innerHtmlImages) {
	const datamine = pairInfos[i].datamine ? " datamine" : "";
	const selectionValue = pairStates[i].selected ? " selected" : "";

	return `<div class="syncPair${selectionValue}${datamine}" data-id="${i}">

			${innerHtmlImages}

			${pairInfosHTML[i]}
		</div>`;
}

function generateInfosHTML(i) {
	const pair = pairsData[i];
	const infos = pairInfos[i];
	const roleCombi = infos.roleCombi;

	const tags = (list, prefix) => list.map(t => prefix + t).join(", ");

	return `<div class="syncInfos" data-html2canvas-ignore="true">
				<p class="infoDexNum">${pair.dexNumber}</p>
				<p class="infoTrainerName">${pair.trainerName}</p>
				<p class="infoTrainerAltName">${pair.trainerAlt}</p>
				<p class="infoPokemonNum">${pair.pokemonNumber}</p>
				<p class="infoPokemonName">${pair.pokemonName}
					<span class="infoPokemonGender">${pair.pokemonGender}</span>
				</p>
				<p class="infoPokemonForms">${tags(pair.pokemonForm, "")}</p>
				<p data-order="${infos.order.infoPokemonType}" class="infoPokemonType">${pair.pokemonType}</p>
				<p data-order="${infos.order.infoPokemonWeak}" class="infoPokemonWeak">${pair.pokemonWeak}</p>
				<p data-order="${infos.order.infoSyncPairRole}" class="infoSyncPairRole">${pair.syncPairRole}</p>
				<p data-order="${infos.order.infoSyncPairRoleEX}" class="infoSyncPairRoleEX">${pair.syncPairRoleEX}</p>
				<p data-order="${roleCombi}" class="infoSyncPairRoleCombi">${roleCombi}</p>
				<p class="infoSyncPairRarity">${pair.syncPairRarity}</p>
				<p class="infoSyncPairEXPose">${pair.syncPairEXPose}</p>
				<p class="infoSyncPairEXColor">${pair.syncPairEXColor}</p>
				<p class="infoSyncPairSuperawakening">${pair.syncPairSuperawakening}</p>
				<p class="infoReleaseDate">${infos.releaseDate}</p>
				<p data-order="${infos.order.infoSyncPairAcquisition}" class="infoSyncPairAcquisition">${pair.syncPairAcquisition}</p>
				<p data-order="${infos.order.infoSyncPairRegion}" class="infoSyncPairRegion">${pair.syncPairRegion}</p>
				<p class="infoSyncPairThemes">${tags(pair.themes, "theme_")}</p>
				<p class="infoSyncPairTags">${infos.tagsText}</p>
			</div>`;
}

/* Implied stat targets, for the same stat: a duo that can boost an ally / all allies can also boost itself,
   and a duo that can lower all opponents can also lower one opponent.
   The implied tag is displayed right before the tag it comes from, followed by DERIVED_TAG_SUFFIX. */
const DERIVED_TAG_SUFFIX = " (derived)";
const STAT_IMPLIED_TARGETS = {
	boost: { "an ally": ["Self"], "all allies": ["Self"] },
	drop:  { "all opponents": ["An Opponent"] }
};

function withDerivedStatTags(tagList) {
	const statTag = /^(Stat (Boost|Drop): [^:]+): (Self|An Ally|All Allies|An Opponent|All Opponents)$/i;
	const present = new Set(tagList.map(t => t.toLowerCase()));
	const result = [];

	tagList.forEach(tag => {
		const match = statTag.exec(tag);
		const implied = match
			? (STAT_IMPLIED_TARGETS[match[2].toLowerCase()][match[3].toLowerCase()] || [])
			: [];

		implied.forEach(target => {
			const derived = `${match[1]}: ${target}`;
			if(!present.has(derived.toLowerCase())) {
				present.add(derived.toLowerCase());
				result.push(derived + DERIVED_TAG_SUFFIX);
			}
		});
		result.push(tag);
	});

	return result;
}

/* html of the image containers of a card.
   legacy = true: every image is generated (format of the previous versions, used by the search filters)
   legacy = false: only the displayed images are generated (lighter DOM) */
function generateImagesPairHTML(i, legacy) {
	const state = pairStates[i];
	const lists = imageLists(i);
	const parts = legacy ? legacyImagesParts(i, lists) : slimImagesParts(i, lists);

	return `<div class="syncStar" data-currentImage="${state.star}" data-currentstar="${currentStarValue(i)}">
			${parts.star}
		</div>

		<div class="syncFav" data-currentValues="${state.fav}" data-html2canvas-ignore="true">
			${parts.fav}
		</div>

		<div class="syncLevel" data-currentImage="${state.level}" data-currentlevel="${LEVEL_MAPPING[state.level]}" data-superawakening="${state.level > 4}">
			${parts.level}
		</div>

		<div class="syncRoles">
			<div class="syncRoleEX" data-currentImage="${state.roleEX}">${parts.roleEX}</div>
		</div>

		<div class="syncImages" data-currentImage="${state.image}">
			${parts.image}
		</div>

		<div class="syncGrid" data-currentImage="${state.grid}">
			${parts.grid}
		</div>`;
}

const imgHTML = (src, current) => `<img draggable="false" loading="lazy" src="${src}"${current ? ' class="currentImage"' : ""}>`;

/* all the <img> of an array of image sources,
with the "currentImage" class on the one at index "currentIndex" */
function imagesHTML(imgs, currentIndex) {
	if(imgs == undefined) return "";
	if(imgs.length == 0) return imgHTML("images/empty.png", true);

	const shownIndex = Math.min(currentIndex, imgs.length-1);
	return imgs.map((src, i) => imgHTML(src, i == shownIndex)).join("");
}

/* only the current image */
function currentImageHTML(imgs, currentIndex) {
	if(imgs == undefined) return "";
	if(imgs.length == 0) return imgHTML("images/empty.png", true);

	return imgHTML(imgs[Math.min(currentIndex, imgs.length-1)], true);
}

function favFlags(values) {
	const flags = favString(String(values)).split("");
	return SYNC_FAV_IMGS.map((src, i) => flags[i] != "0");
}

function legacyImagesParts(i, lists) {
	const state = pairStates[i];
	const flags = favFlags(state.fav);

	return {
		star:   imagesHTML(lists.star, state.star),
		fav:    SYNC_FAV_IMGS.map((src, k) => imgHTML(src, flags[k])).join(""),
		level:  imagesHTML(lists.level, state.level),
		roleEX: imagesHTML(lists.roleEX, state.roleEX),
		image:  imagesHTML(lists.image, state.image),
		grid:   imagesHTML(lists.grid, state.grid)
	};
}

function slimImagesParts(i, lists) {
	const state = pairStates[i];
	const flags = favFlags(state.fav);

	/* the 12 hearts are only needed once the heart picker is opened */
	const fav = expandedFavs.has(i)
		? SYNC_FAV_IMGS.map((src, k) => imgHTML(src, flags[k])).join("")
		: SYNC_FAV_IMGS.map((src, k) => flags[k] ? imgHTML(src, true) : "").join("");

	/* the css hides the grid when its current image is the first child:
	   keep the first image so this rule still works */
	const gridIndex = Math.min(state.grid, lists.grid.length-1);
	const grid = gridIndex === 0
		? imgHTML(lists.grid[0], true)
		: imgHTML(lists.grid[0], false) + imgHTML(lists.grid[gridIndex], true);

	return {
		star:   currentImageHTML(lists.star, state.star),
		fav,
		level:  currentImageHTML(lists.level, state.level),
		roleEX: imagesHTML(lists.roleEX, state.roleEX),   // the css uses first/last child
		image:  imagesHTML(lists.image, state.image),     // the view mode uses first/last child
		grid
	};
}

/* update the card of the index i from its state */
function renderCard(i) {
	const card = pairCards[i];
	const state = pairStates[i];
	const lists = imageLists(i);
	const parts = slimImagesParts(i, lists);

	card.classList.toggle("selected", state.selected);

	if(!card._parts) {
		card._parts = {};
		[".syncStar", ".syncFav", ".syncLevel", ".syncRoleEX", ".syncImages", ".syncGrid"].forEach(sel => card._parts[sel] = card.querySelector(sel));
	}

	const update = (selector, attrs, html) => {
		const el = card._parts[selector];
		Object.entries(attrs).forEach(([name, value]) => el.setAttribute(name, value));
		if(el._html !== html) {
			el.innerHTML = html;
			el._html = html;
		}
	};

	update(".syncStar",   {"data-currentimage": state.star, "data-currentstar": currentStarValue(i)}, parts.star);
	update(".syncFav",    {"data-currentvalues": state.fav}, parts.fav);
	update(".syncLevel",  {"data-currentimage": state.level, "data-currentlevel": LEVEL_MAPPING[state.level], "data-superawakening": state.level > 4}, parts.level);
	update(".syncRoleEX", {"data-currentimage": state.roleEX}, parts.roleEX);
	update(".syncImages", {"data-currentimage": state.image}, parts.image);
	update(".syncGrid",   {"data-currentimage": state.grid}, parts.grid);

	searchTextCache[i] = null;
}

/* text used by the search filters (same format as the html of the previous versions) */
function getSearchText(i) {
	if(searchTextCache[i] === null) {
		searchTextCache[i] = generatePairHTML(i, generateImagesPairHTML(i, true)).replaceAll("&lt;&gt;", "<>").toLowerCase();
	}
	return searchTextCache[i];
}


/*-----------------------------------------------------------------------------
	CARDS: state (localStorage) and image changes
-----------------------------------------------------------------------------*/

function defaultState() {
	return { selected: false, level: 0, image: 0, star: 0, fav: DEFAULT_FAV_VALUES, roleEX: 0, grid: 0 };
}

function storageKey(pair) {
	return pair.trainerName + "|" + pair.pokemonNumber;
}

function readStateFromLocalStorage(pair) {
	const stored = localStorage.getItem(storageKey(pair));

	/* "X|Y|Z|W|R|G": X sync level, Y syncpair image, Z sync star, W favorite, R EX role, G grid */
	if(stored === null) return defaultState();

	const currentData = stored.split("|");
	const toInt = v => { const n = parseInt(v); return isNaN(n) ? 0 : n; };
	const fav = favString(currentData[3]);

	return {
		selected: true,
		level:  toInt(currentData[0]),
		image:  toInt(currentData[1]),
		star:   toInt(currentData[2]),
		fav:    fav == "" ? DEFAULT_FAV_VALUES : fav,
		roleEX: toInt(currentData[4]),
		grid:   toInt(currentData[5])
	};
}

function saveState(i) {
	const state = pairStates[i];
	localStorage.setItem(storageKey(pairsData[i]), state.level + "|" + state.image + "|" + state.star + "|" + state.fav + "|" + state.roleEX + "|" + state.grid);
}

/* value of the data-currentstar attribute */
function currentStarValue(i) {
	const pair = pairsData[i];
	const state = pairStates[i];

	if(!state.selected) return pair.syncPairRarity;

	/* Eggs: Adjustment for the player character because star image are separated
	Normal : Adjustment for the player character because of Bettie AND Scottie */
	const rarity = parseInt(pair.syncPairRarity);
	if(eggMode) return rarity + state.star;
	if(pair.trainerName == "Player") return Math.floor(state.image/2) + rarity;
	return rarity + state.image;
}

function imageLists(i) {
	const pair = pairsData[i];
	return {
		star:   SYNC_STAR_IMGS,
		fav:    SYNC_FAV_IMGS,
		level:  pair.syncPairSuperawakening ? SYNC_LEVEL_IMGS.concat(SYNC_SUPERAWAKENING_IMGS) : SYNC_LEVEL_IMGS,
		roleEX: SYNC_ROLE_IMGS[pair.syncPairRoleEX.toLowerCase()],
		image:  pair.images,
		grid:   SYNC_GRID_IMGS
	};
}

/* move the current image of the "kind" element ("star", "level", "image", "grid", "roleEX") of the card i */
function swapState(i, kind, step) {
	const state = pairStates[i];
	const lists = imageLists(i);
	const len = (lists[kind] || []).length;

	if(len === 0) return false;

	const curr = parseInt(state[kind]) || 0;
	let next = curr + step;

	if(kind === "grid") {
		const maxLevel = Math.min(4, parseInt(state.level));
		if(step > 0 && next > maxLevel + 1) next = 0;
		if(step < 0 && next < 0) next = maxLevel + 1;
	} else {
		next = next < 0 ? len - 1 : next >= len ? 0 : next;
	}

	/* the grid is reset when the sync level goes back to 1 */
	if(kind === "level" && ((len === 5 && curr === 4) || (len > 5 && curr === 9))) {
		state.grid = 0;
	}

	state[kind] = next;

	/* the EX role is reset when the image is not the EX one anymore */
	if(kind === "image" && !eggMode && !lists.image[next].endsWith("EX.png")) {
		state.roleEX = 0;
	}

	return true;
}

function favString(fav) {
	if(fav.length == 1) {
		const flags = Array(DEFAULT_FAV_VALUES.length).fill("0");
		flags[parseInt(fav)] = "1";
		if(""+fav == "0") { flags[0] = "0"; }
		return flags.join("");
	}
	return fav;
}


/*-----------------------------------------------------------------------------
	CARDS: clicks (event delegation)
-----------------------------------------------------------------------------*/

const isEditLocked = () =>
	localStorage.getItem("viewMode") === "true" ||
	localStorage.getItem("lockMode") === "true";

const KIND_BY_CLASS = {syncStar: "star", syncLevel: "level", syncRoles: "roleEX", syncImages: "image", syncGrid: "grid"};
const SWAP_SELECTOR = ".syncStar, .syncLevel, .syncRoles, .syncImages, .syncGrid";

function handleSwap(i, kind) {
	if(!isEditLocked() && pairStates[i].selected) {
		swapState(i, kind, 1);
		renderCard(i);
		saveState(i);
	}
}

function toggleHeart(i, heart) {
	const k = SYNC_FAV_IMGS.indexOf(heart.getAttribute("src"));
	if(k < 0) return;

	const flags = favFlags(pairStates[i].fav);
	flags[k] = !flags[k];
	pairStates[i].fav = flags.map(f => f ? "1" : "0").join("");

	renderCard(i);
	saveState(i);
}

/* one listener for all cards (event delegation), installed once */
let syncPairsEventsAdded = false;

function addSyncPairsEvents() {
	if(syncPairsEventsAdded) return;
	syncPairsEventsAdded = true;

	const container = document.getElementById("syncPairs");

	const getTarget = e => {
		const card = e.target.closest(".syncPair");
		if(!card || !container.contains(card)) return null;
		return { card, i: cardIndex(card) };
	};

	container.addEventListener("click", e => {
		const t = getTarget(e);
		if(!t) return;

		const fav = e.target.closest(".syncFav");
		if(fav) {
			if(e.target.tagName === "IMG") toggleHeart(t.i, e.target);
			return;
		}

		const el = e.target.closest(SWAP_SELECTOR);
		if(!el) return;

		if(el.classList.contains("syncImages")) {
			if(isEditLocked()) return;
			pairStates[t.i].selected ? unselectIndex(t.i) : selectIndex(t.i);
			countSelection();
		} else {
			handleSwap(t.i, KIND_BY_CLASS[el.classList[0]]);
		}
	});

	addSecondaryActionListener(container, e => {
		const t = getTarget(e);
		if(!t || e.target.closest(".syncFav")) return null;

		const el = e.target.closest(SWAP_SELECTOR);
		if(!el) return null;

		return () => handleSwap(t.i, KIND_BY_CLASS[el.classList[0]]);
	});

	/* the 12 hearts are generated when the heart picker is about to open */
	container.addEventListener("mouseover", e => {
		const fav = e.target.closest(".syncFav");
		if(!fav) return;
		const t = getTarget(e);
		if(!t || expandedFavs.has(t.i)) return;
		expandedFavs.add(t.i);
		renderCard(t.i);
	});
}


/*-----------------------------------------------------------------------------
	SELECTION
-----------------------------------------------------------------------------*/

function selectIndex(i) {
	pairStates[i].selected = true;
	renderCard(i);
	saveState(i);
}

function unselectIndex(i) {
	pairStates[i] = defaultState();
	renderCard(i);
	localStorage.removeItem(storageKey(pairsData[i]));
}

/* takes a ".syncPair" html element */
function selectCard(card) {
	selectIndex(cardIndex(card));
}

/* takes a ".syncPair" html element */
function unselectCard(card) {
	unselectIndex(cardIndex(card));
}

/* count all, visible and selected sync pairs and insert the counts in the corresponding output elements.
   Computed from the classes (no layout computation) */
function countSelection() {
	const isActive = id => document.getElementById(id).classList.contains("btnYellow");

	const hideDatamine = isActive("datamineVisible");
	const onlySelected = isActive("selectedVisible");
	const onlyNotSelected = isActive("notSelectedVisible");

	let total = 0;
	let visible = 0;
	let selected = 0;

	pairCards.forEach(card => {
		const classes = card.classList;
		if(hideDatamine && classes.contains("datamine")) return;
		total++;

		const isSelected = classes.contains("selected");
		if(classes.contains("notFound") || (onlySelected && !isSelected) || (onlyNotSelected && isSelected)) return;

		visible++;
		if(isSelected) selected++;
	});

	if(onlySelected) {
		total = selected;
		visible = selected;
	} else if(onlyNotSelected) {
		total = visible - selected;
		visible = total;
		selected = 0;
	}

	const update = (id, val) => document.getElementById(id).innerHTML = val;
	const format = (part, whole) => `${part} / ${whole}<span class="pairsCounterPercentage"> (${whole ? (part / whole * 100).toFixed(1) : "0.0"}%)</span>`;

	if(visible < total) {
		update("pairsCounterFound", format(selected, visible));
		update("pairsCounterFoundTotal", format(visible, total));
	} else {
		update("pairsCounterFound", "");
		update("pairsCounterFoundTotal", format(selected, total));
	}
}

/* unselect the filtered sync pairs (or all of them) */
function resetSelection() {

	const found = Array.from(document.getElementsByClassName("found"));

	if(parseInt(found.length) > 0 && confirm(`Unselect ${found.length} sync pairs ?\n(Sync level and Sync potential will be reset)`)) {
		found.forEach(unselectCard);
	} else if(parseInt(found.length) == 0 && confirm("Do you really want to unselect all sync pairs ?\n(Sync level and Sync potential will be reset)")) {
		Array.from(document.getElementsByClassName("syncPair")).forEach(unselectCard);
	}
	countSelection();
}

/* select the filtered sync pairs (or all of them) */
function fullSelection() {

	const found = Array.from(document.getElementsByClassName("found"));

	if(parseInt(found.length) > 0 && confirm(`Select ${found.length} sync pairs ?`)) {
		found.forEach(selectCard);
	} else if(parseInt(found.length) == 0 && confirm("Do you really want to select all sync pairs ?")) {
		Array.from(document.getElementsByClassName("syncPair")).forEach(selectCard);
	}
	countSelection();
}

/* invert the selection of the filtered sync pairs (or all of them) */
function invertSelection() {

	if(! confirm(`Do you really to want to invert your current selection ?\n(Sync level and Sync potential will be reset)`)) {
		return
	}

	const found = Array.from(document.getElementsByClassName("found"));

	if(parseInt(found.length) > 0) {
		found.forEach(function(card) {
			if(card.classList.contains("selected")) {
				unselectCard(card)
			} else { selectCard(card) }
		});
	} else {
		Array.from(document.getElementsByClassName("syncPair")).forEach(function(card) {
			if(card.classList.contains("selected")) {
				unselectCard(card)
			} else { selectCard(card) }
		});
	}
	countSelection();
}

function getSelectedPairs() {
	const hasFilter = document.getElementById("search").value !== "" || document.querySelector(".selectedFilter") !== null;
	return document.querySelectorAll(hasFilter ? ".syncPair.selected.found" : ".syncPair.selected");
}


/*-----------------------------------------------------------------------------
	EXPORT / IMPORT
-----------------------------------------------------------------------------*/

function exportToTextAreaAndClipboard(text) {
	const exportTextArea = document.getElementById("exportImportZone");

	exportTextArea.value = text;
	exportTextArea.select()

	navigator.clipboard.writeText(text).then(() => {

		const exportLog = document.getElementById("exportImportLog");
		exportLog.innerHTML = "Copied in clipboard!";
		setTimeout(() => { exportLog.innerHTML = ""; }, 1000);

	}).catch(err => {
		console.error(err);
	});
}

/* go through all selected elements, extract the needed informations and output them */
function exportSelection() {
	const exported = {};

	getSelectedPairs().forEach(card => {
		const i = cardIndex(card);
		const pair = pairsData[i];
		const state = pairStates[i];

		const key = pair.dexNumber + "|" + pair.pokemonNumber;
		const favHex = parseInt(state.fav, 2).toString(16).toUpperCase().padStart(3, "0");

		exported[key] = state.level + "|" + state.image + "|" + state.star + "|" + favHex + "|" + state.roleEX + "|" + state.grid;
	});

	exportToTextAreaAndClipboard(JSON.stringify(exported));
}

/* true when the current image of the "Player & Alcremie" pair is the 5 stars one */
function alcremieIs5Stars(i) {
	const imgs = pairsData[i].images;
	if(!imgs.length) return false;
	return imgs[Math.min(pairStates[i].image, imgs.length-1)].includes("_5.png");
}

function isPlayerAlcremie(i) {
	return pairsData[i].trainerName.includes("Player") && pairsData[i].pokemonName.includes("Alcremie");
}

function exportSelectionAsText() {
	const exported = [];

	getSelectedPairs().forEach(card => {
		const i = cardIndex(card);
		const pair = pairsData[i];
		const state = pairStates[i];

		const trainerText = pair.trainerName.trim();
		const altName = pair.trainerAlt.trim();
		const altNameText = altName ? ` (${altName})` : "";
		const pokemonText = pair.pokemonName.trim();

		const levelText = state.level + 1;

		const starValue = String(currentStarValue(i));
		let starText = starValue === "6" ? " EX" : starValue != "5" ? ` ${starValue}★` : "";
		if(isPlayerAlcremie(i)) {
			starText = alcremieIs5Stars(i) ? "" : " 4★";
		}

		const roleEXText = String(state.roleEX) !== "0" ? " R" : "";
		const gridText = state.grid > 0 ? ` +${state.grid * 2}E` : "";

		exported.push(`${trainerText}${altNameText} & ${pokemonText} [${levelText}/5${starText}${roleEXText}${gridText}]`.trim());
	});

	exportToTextAreaAndClipboard(exported.join("\n"));
}

/* takes the string (with the format from the export function) in the import textarea
go through all syncpairs and apply the need change to the elements */
function importSelection() {

	let imported;

	try {
		imported = JSON.parse(document.getElementById("exportImportZone").value);
	} catch(e) {
		const exportLog = document.getElementById("exportImportLog");
		exportLog.innerHTML = "Invalid code";
		setTimeout(() => { exportLog.innerHTML = ""; }, 1000);
		console.log(e);
		return;
	}

	const invalidKeys = [];
	const inRange = (index, length) => index >= 0 && index < length;

	Array.from(document.getElementsByClassName("syncPair")).forEach(card => {
		const i = cardIndex(card);
		const pair = pairsData[i];
		const key = `${pair.dexNumber}|${pair.pokemonNumber}`;

		unselectIndex(i);

		if(!(key in imported)) return;

		try {
			const [rawLevel, rawImage, rawStar, rawFav, rawRoleEX, rawGrid] = imported[key].split("|");

			if([rawLevel, rawImage, rawStar, rawRoleEX, rawGrid].some(isNaN)) {
				throw new Error(key);
			}

			const state = {
				selected: true,
				level:  parseInt(rawLevel),
				image:  parseInt(rawImage),
				star:   parseInt(rawStar),
				fav:    favString(parseInt(rawFav, 16).toString(2).padStart(12, "0")) || DEFAULT_FAV_VALUES,
				roleEX: parseInt(rawRoleEX),
				grid:   parseInt(rawGrid),
			};

			const lists = imageLists(i);
			const roles = lists.roleEX || [];

			if(!inRange(state.level, lists.level.length) ||
			   !inRange(state.image, Math.max(lists.image.length, 1)) ||
			   !inRange(state.star, lists.star.length) ||
			   !inRange(state.grid, lists.grid.length) ||
			   (roles.length > 0 && !inRange(state.roleEX, roles.length))) {
				throw new Error(key);
			}

			pairStates[i] = state;
			renderCard(i);
			saveState(i);

		} catch {
			const pokemonName = `${pair.pokemonName}\n\t\t\t\t\t${pair.pokemonGender}`.trim();
			invalidKeys.push(`<li>${escapeHTML(key)} (${escapeHTML(pair.trainerName)} & ${escapeHTML(pokemonName)})</li>`)
		}
	});

	const logMessage = invalidKeys.length > 0 ? `Import completed with ${invalidKeys.length} errors:` : "Import completed with no errors!"
	document.getElementById("exportImportLog").innerHTML = logMessage + `<ul>${invalidKeys.join("")}</ul>`;

	countSelection();
}


/*-----------------------------------------------------------------------------
	INCREASE PANEL (bulk actions on the selected sync pairs)
-----------------------------------------------------------------------------*/

/* indexes of the selected cards to change (filtered ones if there is a filter), after confirmation */
function confirmedSelectedIndexes(filteredMessage, allMessage) {
	const hasFilters = document.getElementsByClassName("selectedFilter").length > 0 || document.getElementById("search").value !== "";

	let cards = [];
	if(hasFilters && confirm(filteredMessage)) {
		cards = Array.from(document.getElementsByClassName("syncPair selected found"));
	} else if(!hasFilters && confirm(allMessage)) {
		cards = Array.from(document.getElementsByClassName("syncPair selected"));
	}
	return cards.map(cardIndex);
}

function shiftSelected(selector, filteredMessage, allMessage, step) {
	confirmedSelectedIndexes(filteredMessage, allMessage).forEach(i => {
		swapState(i, KIND_BY_SELECTOR[selector], step);
		selectIndex(i);
	});
}

function changeSelectedFavs(selector, filteredMessage, allMessage, step, indexToChange) {
	confirmedSelectedIndexes(filteredMessage, allMessage).forEach(i => {
		const currVals = favString(String(pairStates[i].fav));

		let nextVals = currVals.slice(step) + currVals.slice(0,step);

		if(indexToChange != "none") {
			const newValue = (currVals[indexToChange] == "0") ? "1" : "0";
			nextVals = currVals.substring(0, indexToChange) + newValue + currVals.substring(indexToChange + 1);
		}

		pairStates[i].fav = nextVals;
		selectIndex(i);
	});
}

function resetSelected(selector, filteredMessage, allMessage) {
	const kind = KIND_BY_SELECTOR[selector];

	confirmedSelectedIndexes(filteredMessage, allMessage).forEach(i => {
		if(kind === "fav") {
			pairStates[i].fav = DEFAULT_FAV_VALUES;
		} else {
			const list = imageLists(i)[kind];
			if(kind === "roleEX" && !(list && list.length)) return;
			pairStates[i][kind] = 0;
		}
		selectIndex(i);
	});
}

/* Bulk actions of the "increase" panel, applied to the selected (and filtered) sync pairs.
   target: element changed; step: shift of the current image; favShift: shift of the heart colors; reset: back to default */
const potentialSelector = () => eggMode ? ".syncStar" : ".syncImages";

const BULK_ACTIONS = {
	increaseFavorite:  { text: "Shift the heart color", suffix: " to the next color",     target: ".syncFav", favShift: 1 },
	decreaseFavorite:  { text: "Shift the heart color", suffix: " to the previous color", target: ".syncFav", favShift: -1 },
	resetFavorite:     { text: "Reset the heart color",             target: ".syncFav",    reset: true },
	increaseSyncLevel: { text: "Increase the sync level",           target: ".syncLevel",  step: 1 },
	decreaseSyncLevel: { text: "Decrease the sync level",           target: ".syncLevel",  step: -1 },
	resetSyncLevel:    { text: "Reset the sync level",              target: ".syncLevel",  reset: true },
	increaseSyncStar:  { text: "Increase the potential",            target: potentialSelector, step: 1 },
	decreaseSyncStar:  { text: "Decrease the potential",            target: potentialSelector, step: -1 },
	resetSyncStar:     { text: "Reset the potential",               target: potentialSelector, reset: true },
	increaseSyncGrid:  { text: "Increase the sync grid energy cap", target: ".syncGrid",   step: 1 },
	decreaseSyncGrid:  { text: "Decrease the sync grid energy cap", target: ".syncGrid",   step: -1 },
	resetSyncGrid:     { text: "Reset the sync grid energy cap",    target: ".syncGrid",   reset: true },
	unlockEXRole:      { text: "Switch the EX Role state",          target: ".syncRoleEX", step: 1 },
	resetEXRole:       { text: "Reset the EX Role state",           target: ".syncRoleEX", reset: true },
};

/* confirmation messages: [when a filter is used, without filter] */
const bulkMessages = (text, suffix = "", preposition = "of") =>
	[`${text} ${preposition} all filtered sync pairs${suffix} ?`, `${text} ${preposition} all sync pairs${suffix} ?`];

function runBulkAction(id) {
	const action = BULK_ACTIONS[id];
	const target = typeof action.target === "function" ? action.target() : action.target;
	const [filteredMessage, allMessage] = bulkMessages(action.text, action.suffix);

	if(action.reset) {
		resetSelected(target, filteredMessage, allMessage);
	} else if(action.favShift) {
		changeSelectedFavs(target, filteredMessage, allMessage, action.favShift, "none");
	} else {
		shiftSelected(target, filteredMessage, allMessage, action.step);
	}
}

/* heart buttons of the "increase" panel (value "favoriteX"): toggle this heart on the selected sync pairs.
   The index is the position of the heart image in SYNC_FAV_IMGS, as on the cards */
function selectHeart(heart) {
	const [filteredMessage, allMessage] = bulkMessages("Apply the selected heart color", "", "to");
	changeSelectedFavs(".syncFav", filteredMessage, allMessage, 0, SYNC_FAV_IMGS.indexOf(`images/${heart}.png`));
}


/*-----------------------------------------------------------------------------
	VISIBILITY OPTIONS
-----------------------------------------------------------------------------*/

function toggleVisibilityOption(id) {
	if(id == "allVisible" || id == "selectedVisible" || id == "notSelectedVisible") {
		document.getElementById("allVisible").classList.remove("btnYellow");
		document.getElementById("selectedVisible").classList.remove("btnYellow");
		document.getElementById("notSelectedVisible").classList.remove("btnYellow");
	}

	if(id == "datamineVisible") {
		Array.from(document.getElementsByClassName("datamine")).forEach(unselectCard);
	}

	document.getElementById(id).classList.toggle("btnYellow");

	applyVisibility();
}

function applyVisibility() {

	const userChoices = []

	Array.from(document.getElementById("visibilityOptions").getElementsByClassName("btnYellow")).forEach(function(choice) {
		userChoices.push(choice.id);
	})

	setVisibility(userChoices);

	countSelection();
}

const VISIBILITY_CSS_RULES = {
	allVisible: "",
	selectedVisible: `.syncPair:not([class*="selected"]) { display: none !important; }`,
	notSelectedVisible: `.syncPair[class*="selected"] { display: none !important; }`,
	datamineVisible: `.datamine { display: none !important; } #datamineVisible { text-decoration: line-through; text-decoration-thickness: 2px; }`,
	pairsCounterPercentageVisible: `.pairsCounterPercentage { display: none; }`,
	syncInfosVisible: `.syncPair:hover > .syncInfos { display: none !important; }`,
	syncFavsVisible: `.syncFav { display: none !important; }`,
	syncRoleEXVisible: `.syncRoleEX { display: none !important; }`,
	syncGridVisible: `.syncGrid { display: none !important; }`,
	fullWidthVisible: "" /* done with the "fullWidth" class on <html>, see style.css */
};

function setVisibility(choices) {
	localStorage.setItem("visibilityOptions", JSON.stringify(choices));

	document.getElementById("visibilityStyle").innerHTML = choices.map(choice => VISIBILITY_CSS_RULES[choice] || "").join("\n");
	document.documentElement.classList.toggle("fullWidth", choices.includes("fullWidthVisible"));

	choices.forEach(choice => {
		const el = document.getElementById(choice);
		if(el) {
			el.checked = true;
			el.classList.add("btnYellow");
		}
	});
}

function loadVisibilityFromLocalStorage() {
	const defaultOptions = ["allVisible", "syncFavsVisible", "syncInfosVisible"];
	const options = localStorage.getItem("visibilityOptions")
		? JSON.parse(localStorage.getItem("visibilityOptions"))
		: defaultOptions;

	setVisibility(options);
	/* the dark, lock and view modes are applied by the script in the <head> of index.html */
}


/*-----------------------------------------------------------------------------
	SEARCH AND FILTERS
-----------------------------------------------------------------------------*/

let filterOperator = "|";

/* Search: each filter value is looked up in the search text of each card
(see getSearchText, same format as the html of the cards in the previous versions) */

const STAT_FILTER_REGEX = /^stat (?:boost|drop): (?:attack|defense|spatk|spdef|speed|accuracy|evasiveness|crit)$/i;

const STAT_FILTER_TARGETS = new Set(["self", "an ally", "all allies", "an opponent", "all opponents"]);

function isStatTargetFilter(value) {
	const val = String(value).trim().toLowerCase();

	return STAT_FILTER_REGEX.test(val) || STAT_FILTER_TARGETS.has(val);
}

/* Extract stat + target from each complete tag (cached per card) */
function getStatTargetPairs(i) {

	if(statTagsCache[i] !== null) return statTagsCache[i];

	const tagsText = pairInfos[i].tagsText;

	const statTagRegex =
		/^(stat (?:boost|drop): (?:attack|defense|spatk|spdef|speed|accuracy|evasiveness|crit)):\s*(self|an ally|all allies|an opponent|all opponents)(?: \(derived\))?$/i;

	const pairs = tagsText.split(/\s*,\s*/).map(tag => {

		const match = tag.trim().match(statTagRegex);

		return match
			? {
				stat: match[1].toLowerCase(),
				target: match[2].toLowerCase()
			}
			: null;

	}).filter(Boolean);

	statTagsCache[i] = pairs;
	return pairs;
}

/* Evaluate ONE stat / target token for a syncpair.
   - stat token  : looked up on the tags (stat + target on the SAME tag)
   - target token: when a positive stat is selected, the target is applied to
				   that stat (see "stat" below); otherwise it is looked up alone */
function matchesStatTargetToken(token, pairs, ctx) {

	const isStat = STAT_FILTER_REGEX.test(token.val);

	if(token.neg) {
		return isStat
			? !pairs.some(pair => pair.stat === token.val)
			: !pairs.some(pair => pair.target === token.val);
	}

	if(isStat) {
		// no target selected: the stat alone is enough
		if(!ctx.positiveTargets.length) {
			return pairs.some(pair => pair.stat === token.val);
		}

		// targets selected: stat + target must be on the same tag
		return filterOperator === "&"
			? ctx.positiveTargets.every(target =>
				pairs.some(pair => pair.stat === token.val && pair.target === target))
			: pairs.some(pair =>
				pair.stat === token.val && ctx.positiveTargets.includes(pair.target));
	}

	// positive target with a stat selected, the target is already checked by the stat token
	if(ctx.hasPositiveStat) return true;

	return pairs.some(pair => pair.target === token.val);
}

function applySearch(input) {

	const tokens = input.map(f => {
		let val = f.val.trim().toLowerCase();

		if(!val) return null;

		/* The Target buttons have values like ": All Allies": remove the leading ":" so that
		   they are recognised as stat targets (and not searched as raw text in the whole card) */
		const bare = val.replace(/^:\s*/, "");
		if(STAT_FILTER_TARGETS.has(bare)) val = bare;

		return {
			category: f.category,
			neg: f.neg,
			val
		};
	}).filter(Boolean);

	const hasTokens = tokens.length > 0;

	const byCategory = new Map();

	tokens.forEach(t => {
		if(!byCategory.has(t.category)) {
			byCategory.set(t.category, []);
		}
		byCategory.get(t.category).push(t);
	});

	const categorizedTokens = Array.from(byCategory.entries());

	const statCtx = {
		positiveTargets: tokens
			.filter(t => !t.neg && STAT_FILTER_TARGETS.has(t.val))
			.map(t => t.val),
		hasPositiveStat: tokens
			.some(t => !t.neg && STAT_FILTER_REGEX.test(t.val))
	};

	pairCards.forEach((syncPair, i) => {

		syncPair.classList.remove("found", "notFound");

		if(!hasTokens) return;

		/* text cached per card, rebuilt only when the card changes */
		const text = getSearchText(i);

		/* Categories are always combined with AND */
		const pairs = getStatTargetPairs(i);

		const categoryMatches = categorizedTokens.map(([, catTokens]) => {

			const results = catTokens.map(t => {

				// Stat and target filters are checked on the parsed tags
				if(isStatTargetFilter(t.val)) {
					return matchesStatTargetToken(t, pairs, statCtx);
				}

				// Every other filter keeps its original behaviour
				return t.neg
					? !text.includes(t.val)
					: text.includes(t.val);
			});

			return filterOperator === "&"
				? results.every(Boolean)
				: results.some(Boolean);
		});

		const overallMatch = categoryMatches.every(Boolean);

		if(overallMatch) {
			syncPair.classList.add("found");
		} else {
			syncPair.classList.add("notFound");
		}
	});

	countSelection();
}

function getFilterCategory(button) {
	const group = button.closest(".buttonGroup");
	if(group) {
		const title = group.querySelector(".buttonGroupTitle");
		if(title) return title.textContent.trim();
	}

	const tab = button.closest(".tabContent");
	if(tab) return tab.id;

	return "misc";
}

/* get the string of all selectedFilter btn and search them
also show all filters within a span on the right place */
function applySearchFilters() {
	const filters = [];
	const filterGroups = new Map();

	const pushToGroup = (category, spanHTML) => {
		if(!filterGroups.has(category)) filterGroups.set(category, []);
		filterGroups.get(category).push(spanHTML);
	};

	Array.from(document.getElementsByClassName("selectedFilter")).forEach(function(f) {
		const category = getFilterCategory(f);

		if(f.classList.contains("filterToHide")) {
			filters.push({ category, neg: true, val: f.value });
			pushToGroup(category, `<span class="filterHidden">${f.innerHTML}</span>`);
		} else {
			filters.push({ category, neg: false, val: f.value });
			pushToGroup(category, `<span>${f.innerHTML}</span>`);
		}

	});

	const searchValue = document.getElementById("search").value.trim();
	if(searchValue) {
		const toSearch = searchValue
			.replace(/\s*,\s*/g, ",")
			.split(",")
			.filter(Boolean);

		toSearch.forEach(el => {
			filters.push({ category: "__searchBox__", neg: false, val: 'Name">' + el });
			pushToGroup("__searchBox__", `<span>${escapeHTML(el)}</span>`);
		});
	}

	const groupsArr = Array.from(filterGroups.values());
	const hasMultipleCategories = groupsArr.length > 1;

	const groupsHTML = groupsArr.map(spans => {
		const joined = spans.join(` ${filterOperator} `);
		return (hasMultipleCategories && spans.length > 1) ? `(${joined})` : joined;
	});

	document.getElementById("filtersUsed").innerHTML = groupsHTML.join(" & ");

	applySearch(filters);

	const removeBtn = document.getElementById("removeFilters");
	const mobileMenu = document.getElementById("mobileMenuFilters");

	if(filters.length > 0) {
		removeBtn.classList.add("btnRed");
		mobileMenu.classList.add("mobileMenu_selected");
		removeBtn.innerHTML = `<i class="bi bi-x-square-fill"></i>&nbsp;Filters (${filters.length})`;
	} else {
		removeBtn.classList.remove("btnRed");
		mobileMenu.classList.remove("mobileMenu_selected");
		removeBtn.innerHTML = `<i class="bi bi-x-square"></i>&nbsp;Filters`;
	}
}

function toggleFilterOperator() {
	if(filterOperator == "&") {
		filterOperator = "|";
		document.getElementById("searchOperator").innerHTML = `Search : OR<span class="tooltiptext">Match at least one selected filter within a category</span>`;
	}
	else if(filterOperator == "|") {
		filterOperator = "&";
		document.getElementById("searchOperator").innerHTML = `Search : AND<span class="tooltiptext">Match all selected filters within a category</span>`;
	}

	applyFilters();
}

/* just remove the selectedFilter class of all current filters */
function removeFilters() {
	document.getElementById("search").value = "";
	Array.from(document.getElementsByClassName("selectedFilter")).forEach(f => f.classList.remove("selectedFilter", "filterToHide"));
	document.getElementById("btnDate").classList.remove("filterDateEnable");
	applyFilters();

	if(document.getElementById("hideEmptySeparators").checked) {
		showSeparators(SORT_ID_TO_INFO_SELECTOR[document.getElementById("sorting").querySelector(".btnBlue").id]);
	}
}

function applyDateFilter() {
	applySearchFilters();

	const date1 = document.getElementById("date1").value || "2019-08-29";
	const date2 = document.getElementById("date2").value || "2024-12-31";

	const hasFilters = document.getElementsByClassName("selectedFilter").length > 0 || document.getElementById("search").value !== "";
	const syncPairs = hasFilters ? document.querySelectorAll(".syncPair.found") : Array.from(document.getElementsByClassName("syncPair"));

	syncPairs.forEach(pair => {
		const datePair = pair.querySelector(".infoReleaseDate").textContent;
		const inRange = date1 <= datePair && datePair <= date2;

		pair.classList.toggle("found", inRange);
		pair.classList.toggle("notFound", !inRange);
	});

	let selectedFiltersCount = document.getElementsByClassName("selectedFilter").length;
	if(document.getElementById("search").value !== "") selectedFiltersCount++;

	const filtersUsedEl = document.getElementById("filtersUsed");
	filtersUsedEl.innerHTML = `<span class="filterDate"><i class="bi bi-calendar-minus"></i>&nbsp;${escapeHTML(date1)}&nbsp;<i class="bi bi-arrow-right"></i>&nbsp;${escapeHTML(date2)}&nbsp;<i class="bi bi-calendar-plus"></i></span>${filtersUsedEl.innerHTML}`;

	const removeFiltersEl = document.getElementById("removeFilters");
	removeFiltersEl.classList.add("btnRed");
	removeFiltersEl.innerHTML = `<i class="bi bi-x-square-fill"></i>&nbsp;Filters (${selectedFiltersCount + 1})`;

	document.getElementById("mobileMenuFilters").classList.add("mobileMenu_selected");

	countSelection();
}

function applyFilters() {
	if(document.getElementById("btnDate").classList.contains("filterDateEnable")) {
		applyDateFilter();
	} else {
		applySearchFilters();
	}
	removeEmptySeparators();
}


/*-----------------------------------------------------------------------------
	SEPARATORS
-----------------------------------------------------------------------------*/

/* Separators */
function showSeparators(dataToSeparate) {
	removeSeparators();

	const syncPairs = Array.from(document.getElementsByClassName("syncPair"));
	if(!syncPairs.length) return;

	const handlers = {
		".syncStar": el => {
			const parent = el.parentElement;
			const trainer = parent.querySelector(".infoTrainerName").textContent;
			const pokemon = parent.querySelector(".infoPokemonName").textContent;

			let idx = Math.max(parseInt(el.dataset.currentstar)-1,0);
			if(trainer.includes("Player") && pokemon.includes("Alcremie")) {
				idx = parent.querySelector(".syncImages .currentImage").src.includes("_5.png") ? 4 : 3;
			}
			return `<img src="${SEPARATOR_STAR_IMGS[idx]}">`
		},

		".syncLevel": el => {
			const idx = Math.min(parseInt(el.dataset.currentimage), 4);
			return `<img src="${SYNC_LEVEL_IMGS[idx]}">`;
		},

		".syncLevel2": el => {
			const levelEl = el.closest(".syncPair").querySelector(".syncLevel");
			const idx = parseInt(levelEl.dataset.currentimage);
			const src = idx <= 4 ? "images/0.png" : SYNC_LEVEL_IMGS.concat(SYNC_SUPERAWAKENING_IMGS)[idx];
			return `<img src="${src}">`;
		},

		".syncFav": el => {
			const imgs = Array.from(el.getElementsByClassName("currentImage")).map(i => i.outerHTML);
			return imgs.length ? imgs.join("") : `<img draggable="false" loading="lazy" src="images/favorite1.png">`;
		},

		".selected": el => el.classList.contains("selected") ? "Have" : "Not have",

		".infoReleaseDate": el => {
			let val = el.textContent;
			if(document.getElementById("separateByYear").checked) val = val.substring(0,4);
			else if(document.getElementById("separateByMonth").checked) val = val.substring(0,7)
			else if(document.getElementById("separateByDay").checked) val = val.substring(0,10);
			else if(document.getElementById("separateByVersion").checked) val = val.split(" ")[1];
			return val;
		},

		".infoPokemonType": el => `<img src="images/type_${el.textContent.toLowerCase()}.png">&nbsp;${el.textContent}`,

		".infoSyncPairRole": el => {
			const r = el.textContent.replace(/ \((Special|Physical)\)/,"");
			return `<img src="images/role_${r.toLowerCase()}.png">&nbsp;${r}`;
		},

		".infoSyncPairRoleEX": el => {
			const r = el.textContent.replace(/ \((Special|Physical)\)/,"");
			const html = `<img src="images/role_ex_${r.toLowerCase()}_2.png">&nbsp;${r}`;
			return html.includes("role_ex__2.png") ? "" : html;
		},

		".infoSyncPairRoleCombi": el => document.getElementById(el.textContent).innerHTML.replace('png">/','png">&nbsp;/'),

		".syncGrid": el => `<img src="${SYNC_GRID_IMGS[parseInt(el.dataset.currentimage)]}">`,

		".syncRoleEX": el => el.dataset.currentimage.replace("1",`<img src="images/icon_role_ex.png">`).replace("0",`<img src="images/icon_role_ex_2.png">`),

		default: el => el.textContent.replace(/ \((Special|Physical)\)|\|2/g,"")
	};

	const separatorText = el => (handlers[dataToSeparate] || handlers.default)(el);

	let prevValue = separatorText(syncPairs[0].querySelector(dataToSeparate) || syncPairs[0]);
	syncPairs[0].insertAdjacentHTML("beforebegin", `<div class="separator"><span>${prevValue}</span></div>`);

	for(let i = 1; i < syncPairs.length; i++) {
		const currEl = syncPairs[i].querySelector(dataToSeparate) || syncPairs[i];
		const currValue = separatorText(currEl);

		if(currValue !== prevValue) {
			syncPairs[i].insertAdjacentHTML("beforebegin", `<div class="separator"><span>${currValue}</span></div>`);
			prevValue = currValue;
		}
	}
}

function removeSeparators() {
	Array.from(document.getElementsByClassName("separator")).forEach(separator => separator.remove());
}

function removeEmptySeparators() {
	const hideEmpty = document.getElementById("hideEmptySeparators").checked;
	const hasFilters = document.getElementsByClassName("selectedFilter").length > 0;

	if(!hideEmpty || !hasFilters) return;

	const sortBtn = document.getElementById("sorting").querySelector(".btnBlue");
	showSeparators(SORT_ID_TO_INFO_SELECTOR[sortBtn.id]);

	const pairs = Array.from(document.getElementById("syncPairs").children).reverse();
	let pairFound = false;

	for(const element of pairs) {
		if(element.classList.contains("found")) {
			pairFound = true;
		} else if(element.classList.contains('separator')) {
			if(!pairFound) {
				element.remove();
			} else {
				pairFound = false;
			}
		}
	}
}


/*-----------------------------------------------------------------------------
	SORTING
-----------------------------------------------------------------------------*/

/* Sorting: the values are read from the data (no DOM query in the comparisons),
   then the cards are moved once. Array.prototype.sort is stable: equal cards keep their current order */
const isSortAsc = () => document.getElementById("sortingOrder").dataset.asc === "true";
const compareValues = (a, b) => a === b ? 0 : (a > b ? 1 : -1);
const ascending = asc => asc ? compareValues : (a, b) => -compareValues(a, b);
const descending = asc => ascending(!asc);

function sortCards(getKey, compare) {
	const container = document.getElementById("syncPairs");
	const cards = Array.from(container.getElementsByClassName("syncPair"));
	const keys = new Map(cards.map(card => [card, getKey(cardIndex(card))]));

	cards.sort((a, b) => compare(keys.get(a), keys.get(b)));

	removeSeparators();
	const fragment = document.createDocumentFragment();
	cards.forEach(card => fragment.appendChild(card));
	container.appendChild(fragment);
}

/* same comparison as the former tinysort library for attribute values (case insensitive, numeric ending compared as numbers) */
function attributeCompare(asc) {
	const normalize = v => String(v).toLowerCase().replace(/\s+/g, " ");
	const numberEnd = /(-?\d+\.?\d*)\s*$/;

	return (a, b) => {
		let left = normalize(a), right = normalize(b);
		if(left === right) return 0;

		const leftNumber = left.match(numberEnd), rightNumber = right.match(numberEnd);
		if(leftNumber && rightNumber && left.slice(0, left.length - leftNumber[0].length) === right.slice(0, right.length - rightNumber[0].length)) {
			left = parseFloat(leftNumber[0]);
			right = parseFloat(rightNumber[0]);
		}
		const result = left < right ? -1 : left > right ? 1 : 0;
		return asc ? result : -result;
	};
}

const starsForSort = i => {
	if(isPlayerAlcremie(i)) return alcremieIs5Stars(i) ? 5 : 4;
	return parseInt(currentStarValue(i));
};
const infoOrder = name => i => pairInfos[i].order[name];
const stateValue = name => i => parseInt(pairStates[i][name]);

/* sort button id: value of each card and comparison (ascending / descending when the "sorting order" button is "asc") */
const SORTS = {
	sortByDexNumber:          { key: i => i,                                   compare: asc => attributeCompare(asc) },
	sortByPokemonNumber:      { key: i => pairsData[i].pokemonNumber,          compare: ascending },
	sortByTrainer:            { key: i => pairsData[i].trainerName,            compare: ascending },
	sortByDate:               { key: i => pairInfos[i].releaseDate,            compare: descending },
	sortByType:               { key: infoOrder("infoPokemonType"),             compare: ascending },
	sortByWeakness:           { key: infoOrder("infoPokemonWeak"),             compare: ascending },
	sortByRole:               { key: infoOrder("infoSyncPairRole"),            compare: ascending },
	sortByRoleEX:             { key: infoOrder("infoSyncPairRoleEX"),          compare: ascending },
	sortByRegion:             { key: infoOrder("infoSyncPairRegion"),          compare: ascending },
	sortByAcquisition:        { key: infoOrder("infoSyncPairAcquisition"),     compare: ascending },
	sortByRoleCombi:          { key: i => pairInfos[i].roleCombi,              compare: ascending },
	sortByStar:               { key: starsForSort,                             compare: descending },
	sortBySyncLevel:          { key: stateValue("level"),                      compare: descending },
	sortBySyncSuperawakening: { key: stateValue("level"),                      compare: descending },
	sortByGrid:               { key: stateValue("grid"),                       compare: descending },
	sortByEXRoleUnlock:       { key: stateValue("roleEX"),                     compare: descending },
	sortByFavorite:           { key: stateValue("fav"),                        compare: descending },
	sortBySelected:           { key: i => pairCards[i].getAttribute("class"),  compare: asc => attributeCompare(!asc) },
};

function applySort(id) {
	const sort = SORTS[id];
	sortCards(sort.key, sort.compare(isSortAsc()));

	if(document.getElementById("showSeparator").checked) { showSeparators(SORT_ID_TO_INFO_SELECTOR[id]); }
}

/* the "separate by" date options are only shown with the separators of the release date sort */
function updateDateSeparatorOptions() {
	const visible = document.getElementById("showSeparator").checked && document.getElementById("sortByDate").classList.contains("btnBlue");
	document.getElementById("separateByDateOptions").classList.toggle("hide", !visible);
}

function clickCurrentSort() {
	document.querySelector("#sorting .btnBlue").click();
}

function toggleSortingOrder() {
	const btn = document.getElementById("sortingOrder");
	const asc = btn.dataset.asc !== "true";
	btn.dataset.asc = asc;
	btn.classList.toggle("bi-sort-down-alt", asc);
	btn.classList.toggle("bi-sort-up-alt", !asc);
	clickCurrentSort();
}

function toggleSeparators() {
	const checked = document.getElementById("showSeparator").checked;
	document.getElementById("hideEmptySeparatorsOption").classList.toggle("hide");
	if(!checked) { document.getElementById("hideEmptySeparators").checked = false; }

	removeSeparators();
	clickCurrentSort();
	updateDateSeparatorOptions();
}

function toggleHideEmptySeparators() {
	removeEmptySeparators();
	clickCurrentSort();
}


/*-----------------------------------------------------------------------------
	MODES (lock, view, dark, eggs) AND PANELS
-----------------------------------------------------------------------------*/

const PANELS = {
	selection:    { btn: "selectionBtns",    content: "selectionOptions" },
	increase:     { btn: "increaseBtns",     content: "increaseOptions" },
	visibility:   { btn: "visibilityBtns",   content: "visibilityOptions" },
	exportImport: { btn: "exportImportBtns", content: "exportImportDiv" },
	sorting:      { btn: "showSorting",      content: "sorting", visibleClass: "sortingVisible" },
};

/* lock, view and dark modes: an optional stylesheet, its state is kept in localStorage */
function toggleStyleMode(mode) {
	const sheet = document.getElementById(`${mode}Css`);
	const enabled = sheet.disabled;
	sheet.disabled = !enabled;
	localStorage.setItem(mode, enabled);
}

function closePanels(names) {
	names.forEach(name => {
		document.getElementById(PANELS[name].btn).classList.remove("btnBlue");
		document.getElementById(PANELS[name].content).classList.add("hide");
	});
}

function toggleLockMode() {
	toggleStyleMode("lockMode");
	closePanels(["selection", "increase"]);
}

function toggleViewMode() {
	toggleStyleMode("viewMode");
	closePanels(["selection", "increase", "exportImport"]);
}

function togglePanel(name) {
	Object.entries(PANELS).forEach(([key, panel]) => {
		const btnEl = document.getElementById(panel.btn);
		const contentEl = document.getElementById(panel.content);

		if (key === name) {
			btnEl.classList.toggle("btnBlue");
			if (panel.visibleClass) {
				contentEl.classList.toggle(panel.visibleClass);
			} else {
				contentEl.classList.toggle("hide");
			}
		} else {
			btnEl.classList.remove("btnBlue");
			if (panel.visibleClass) {
				contentEl.classList.remove(panel.visibleClass);
			} else {
				contentEl.classList.add("hide");
			}
		}
	});
}

/* Egg Mode */
function toggleEggMode() {
	const btn = document.getElementById("btnEggs");
	eggMode = !btn.classList.contains("btnEggsON");
	generatePairs(eggMode ? EGGS : SYNCPAIRS);
	btn.classList.toggle("btnEggsON", eggMode);
}


/*-----------------------------------------------------------------------------
	ITEMS
-----------------------------------------------------------------------------*/

function toggleItems() {

	document.getElementById("btnItems").classList.toggle("btnItemsON");
	document.getElementById("items").classList.toggle("hide");

	if(document.getElementById("items").innerHTML == "") {
		generateItemsHTML(ITEMS);
	}

	document.getElementById("items").scrollIntoView(true);
}

function generateItemsHTML(items) {
	const storedItems = JSON.parse(localStorage.getItem("syncPairsTrackerItems") || "{}");

	const result = items.map(it => {
		let count = parseInt(storedItems[it.name]) || 0;
		const noItemClass = count === 0 ? " noItem" : "";

		return `
			<div class="item itemBg_${it.background}${noItemClass}">
				<div class="itemInfos">
					<img draggable="false" class="itemImg" src="${it.image}">
					<p class="itemName">${it.name}</p>
					<p class="itemCount">${count}</p>
				</div>
				<div class="itemIncrDrec" data-html2canvas-ignore="true">
					<button type="button" class="btnIncreaseItem">+</button>
					<button type="button" class="btnDecreaseItem">-</button>
				</div>
			</div>`;
	}).join("");

	const container = document.getElementById("items");
	container.innerHTML = result;

	const saveItems = () => {
		const data = {};
		[...container.getElementsByClassName("item")].forEach(i => {
			data[i.querySelector(".itemName").textContent] = i.querySelector(".itemCount").textContent;
		});
		localStorage.setItem("syncPairsTrackerItems", JSON.stringify(data));
	};

	const updateCount = (itemHtml, delta) => {
		const countEl = itemHtml.querySelector(".itemCount");
		let count = parseInt(countEl.textContent) + delta;

		if(count <= 0) {
			count = 0;
			itemHtml.classList.add("noItem");
		} else {
			itemHtml.classList.remove("noItem");
		}
		countEl.textContent = count;
		saveItems();
	};

	[...container.getElementsByClassName("itemInfos")].forEach(info => {
		info.addEventListener("click", () => updateCount(info.parentElement, 1));

		addSecondaryActionListener(info, () => () => updateCount(info.parentElement, -1));
	});

	[...container.getElementsByClassName("btnIncreaseItem")].forEach(btn =>
		btn.addEventListener("click", () => updateCount(btn.closest(".item"), 1))
	);

	[...container.getElementsByClassName("btnDecreaseItem")].forEach(btn =>
		btn.addEventListener("click", () => updateCount(btn.closest(".item"), -1))
	);
}


/*-----------------------------------------------------------------------------
	NEWS
-----------------------------------------------------------------------------*/

let currentNewsIndex = 0;

function updateNews() {

	if(currentNewsIndex < 0) { currentNewsIndex = 0; }
	if(currentNewsIndex > NEWS.length-2) { currentNewsIndex = NEWS.length-2; }

	document.getElementById("newsList").innerHTML =
		`<li><span>${NEWS[currentNewsIndex+1].date}</span><span>${NEWS[currentNewsIndex+1].info.replaceAll("\n", "<br>")}</span></li>
		<li><span>${NEWS[currentNewsIndex].date}</span><span>${NEWS[currentNewsIndex].info.replaceAll("\n", "<br>")}</span></li>`;
}


/*-----------------------------------------------------------------------------
	SCREENSHOT
-----------------------------------------------------------------------------*/

/* html2canvas is only loaded when a screenshot is requested */
let html2canvasLoading = null;

function loadHtml2canvas() {
	if(window.html2canvas) return Promise.resolve();

	if(!html2canvasLoading) {
		html2canvasLoading = new Promise((resolve, reject) => {
			const script = document.createElement("script");
			script.src = "js/lib/html2canvas.min.js";
			script.onload = resolve;
			script.onerror = () => { html2canvasLoading = null; reject(new Error("html2canvas could not be loaded")); };
			document.head.appendChild(script);
		});
	}
	return html2canvasLoading;
}

/* use html2canvas to take screenshot */
function takeScreenshot(id) {
	document.getElementById("screenshotLoading").classList.remove("hide");
	document.getElementById("screenshotDone").classList.add("hide");

	loadHtml2canvas().then(() => renderScreenshot(id)).catch(e => {
		console.error(e);
		document.getElementById("screenshotLoading").classList.add("hide");
		document.getElementById("screenshotDone").classList.remove("hide");
	});
}

/* first background image and first opaque colour found from el up to <html>
   (getComputedStyle gives absolute url(), so it works in the html2canvas clone) */
function getPageBackground(el) {
	const bg = { image:"none", repeat:"repeat", size:"auto", color:null };
	for(let node = el; node && node.nodeType === 1; node = node.parentElement) {
		const cs = getComputedStyle(node);
		if(bg.image === "none" && cs.backgroundImage !== "none") {
			bg.image = cs.backgroundImage;
			bg.repeat = cs.backgroundRepeat;
			bg.size = cs.backgroundSize;
		}
		if(!bg.color && cs.backgroundColor !== "transparent" && !/rgba\(.*,\s*0\)$/.test(cs.backgroundColor)) {
			bg.color = cs.backgroundColor;
		}
		if(bg.image !== "none" && bg.color) break;
	}
	return bg;
}

function renderScreenshot(id) {

	document.getElementById("screenshot").classList.add("hide");
	document.getElementById("pairsCounter").classList.add("forScreenshot");
	document.getElementById("syncPairs").classList.add("forScreenshot");
	document.getElementById("items").classList.add("forScreenshot");
	document.getElementById("linkTool").classList.remove("hide");

	/* the textured background is painted by an ancestor of #rightSide (and with
	   background-attachment: fixed), which html2canvas does not draw: copy it onto the clone */
	const pageBg = getPageBackground(document.getElementById("rightSide"));

	html2canvas(document.getElementById("rightSide"),{
			backgroundColor:pageBg.color,
			windowWidth:1920,
			windowHeight:1080,
			scale:1,
			onclone: doc => {
				const clone = doc.getElementById("rightSide");
				if(!clone) return;
				clone.style.backgroundColor = pageBg.color;
				if(pageBg.image !== "none") {
					clone.style.backgroundImage = pageBg.image;
					clone.style.backgroundRepeat = pageBg.repeat;
					clone.style.backgroundSize = pageBg.size;
					clone.style.backgroundPosition = "0 0";
				}
				clone.style.backgroundAttachment = "scroll";
			}
		}).then(canvas => {

			canvas.toBlob((blob) => {

				if(id == "takeScreenshot") {
					document.getElementById("screenshot").classList.remove("hide");
					document.getElementById("screenshot").innerHTML = "<p>Your image :</p>";

					const url = URL.createObjectURL(blob);
					const img = document.createElement("img");

					img.src = url;
					img.setAttribute("draggable", "false");

					document.getElementById("screenshot").appendChild(img);
					document.getElementById("screenshot").scrollIntoView(true);

				} else if(id == "downloadScreenshot") {
					document.getElementById("screenshot").classList.add("hide");
					document.getElementById("screenshot").innerHTML = "";

					const url = URL.createObjectURL(blob);
					const link = document.createElement("a");

					link.onload = () => { URL.revokeObjectURL(url); };
					link.href = url;
					link.download = "SyncPairsTracker.png";

					document.body.appendChild(link);
					link.click();
					document.body.removeChild(link);
				}
			});

			document.getElementById("pairsCounter").classList.remove("forScreenshot");
			document.getElementById("syncPairs").classList.remove("forScreenshot");
			document.getElementById("items").classList.remove("forScreenshot");
			document.getElementById("linkTool").classList.add("hide");

			document.getElementById("leftSide").classList.remove("leftSideVisible");

			document.getElementById("screenshotLoading").classList.add("hide");
			document.getElementById("screenshotDone").classList.remove("hide");
	});
}


/*-----------------------------------------------------------------------------
	LEFT SIDE, MOBILE MENU AND SEARCH BAR
-----------------------------------------------------------------------------*/

function addLeftSideEvents() {
	const filterButtons = [...document.getElementById("filters").getElementsByTagName("button")];
	filterButtons.forEach(b => b.addEventListener("click", () => {
		if(!b.classList.contains("selectedFilter")) {
			b.classList.add("selectedFilter");
			b.classList.remove("filterToHide");
		} else {
			b.classList.toggle("filterToHide");
			if(!b.classList.contains("filterToHide")) {
				b.classList.remove("selectedFilter");
			}
		}
		applyFilters();
	}));

	const sortButtons = [...document.getElementById("sorting").getElementsByTagName("button")];
	sortButtons.forEach(b => b.addEventListener("click", () => {
		applySort(b.id);
		sortButtons.forEach(btn => btn.classList.remove("btnBlue"));
		b.classList.add("btnBlue");
		updateDateSeparatorOptions();
		removeEmptySeparators();
	}));

	const groupTitles = [
		...document.getElementsByClassName("buttonGroupTitle"),
		...document.getElementsByClassName("subGroupTitle")
	];
	groupTitles.forEach(g => g.addEventListener("click", () => g.parentElement.classList.toggle("groupClose")));
}

/* add onerror event on all images and prevent from being draggable */
let imageFallbackAdded = false;

function addImageFallback() {
	if(imageFallbackAdded) return;
	imageFallbackAdded = true;

	/* one listener for all images ("error" does not bubble: capture phase) */
	document.addEventListener("error", e => {
		const img = e.target;
		if(img.tagName === "IMG" && !img.src.endsWith("images/empty.png")) {
			img.src = "images/empty.png";
		}
	}, true);
}

/* Mobile Menu: show the filters or the options panel */
function showMobilePanel(panel) {
	const isFilters = panel === "filters";

	document.getElementById("leftSide").classList.add("leftSideVisible");
	document.getElementById("leftSideTop").innerHTML = `<p>${isFilters ? "Filters" : "Options"}</p>`;

	document.getElementById("removeFiltersMobile").classList.toggle("hide", !isFilters);
	document.getElementById("filters").classList.toggle("hide", !isFilters);
	["leftSideHead", "news", "options", "credits", "btnDarkMode"].forEach(id => document.getElementById(id).classList.toggle("hide", isFilters));
}

/* Search Bar: the search waits for a short pause in the typing */
let searchTimer = null;

function onSearchKeyup() {
	clearTimeout(searchTimer);
	searchTimer = setTimeout(() => {
		if(document.getElementById("btnDate").classList.contains("filterDateEnable")) {
			applyDateFilter();
		} else {
			applySearchFilters();
		}
	}, 150);
}


/*-----------------------------------------------------------------------------
	EVENT LISTENERS OF THE PAGE
-----------------------------------------------------------------------------*/

/* click listeners of the buttons, by id */
const CLICK_HANDLERS = {
	btnEggs:             toggleEggMode,
	btnItems:            toggleItems,
	btnDarkMode:         () => toggleStyleMode("darkMode"),
	previousNews:        () => { currentNewsIndex++; updateNews(); },
	nextNews:            () => { currentNewsIndex--; updateNews(); },

	selectionBtns:       () => togglePanel("selection"),
	increaseBtns:        () => togglePanel("increase"),
	visibilityBtns:      () => togglePanel("visibility"),
	exportImportBtns:    () => togglePanel("exportImport"),
	showSorting:         () => togglePanel("sorting"),

	fullSelection,
	resetSelection,
	invertSelection,

	exportSelection,
	exportSelectionAsText,
	importSelection,
	takeScreenshot:      () => takeScreenshot("takeScreenshot"),
	downloadScreenshot:  () => takeScreenshot("downloadScreenshot"),

	lockMode:            toggleLockMode,
	viewMode:            toggleViewMode,
	searchOperator:      toggleFilterOperator,
	removeFilters,
	removeFiltersMobile: removeFilters,
	btnDate:             () => { document.getElementById("btnDate").classList.toggle("filterDateEnable"); applyFilters(); },

	sortingOrder:        toggleSortingOrder,
	showSeparator:       toggleSeparators,
	hideEmptySeparators: toggleHideEmptySeparators,

	mobileMenuHome:      () => document.getElementById("leftSide").classList.remove("leftSideVisible"),
	mobileMenuFilters:   () => showMobilePanel("filters"),
	mobileMenuOptions:   () => showMobilePanel("options"),
};

Object.entries(CLICK_HANDLERS).forEach(([id, handler]) => document.getElementById(id).addEventListener("click", handler));

Object.keys(BULK_ACTIONS).forEach(id => document.getElementById(id).addEventListener("click", () => runBulkAction(id)));

Object.keys(VISIBILITY_CSS_RULES).forEach(id => document.getElementById(id).addEventListener("click", () => toggleVisibilityOption(id)));

Array.from(document.getElementById("heartColors").getElementsByClassName("btn")).forEach(b =>
	b.addEventListener("click", () => selectHeart(b.value)));

["separateByYear", "separateByMonth", "separateByDay", "separateByVersion"].forEach(id =>
	document.getElementById(id).addEventListener("click", () => { showSeparators(".infoReleaseDate"); removeEmptySeparators(); }));

["date1", "date2"].forEach(id => document.getElementById(id).addEventListener("change", applyFilters));

document.getElementById("search").addEventListener("keyup", onSearchKeyup);

const optionsStickyObserver = new IntersectionObserver(
	([e]) => e.target.classList.toggle("optionsSticky", e.intersectionRatio < 1),
	{ threshold: [1] }
);

optionsStickyObserver.observe(document.getElementById("options"));


/*-----------------------------------------------------------------------------
	START
-----------------------------------------------------------------------------*/

function generatePairs(pairs) {
	generatePairsHTML(pairs);

	addSyncPairsEvents();

	addImageFallback();

	removeFilters();
}

function init() {

	document.getElementById("version").innerHTML = VERSION;
	document.getElementById("linkToolVer").innerHTML = VERSION;

	document.getElementById("date1").valueAsDate = new Date("2019-08-29");
	document.getElementById("date2").valueAsDate = new Date();

	loadVisibilityFromLocalStorage();

	updateNews();

	try { generatePairs(SYNCPAIRS);	} catch(e) {
		console.log(e);
		document.getElementById("syncPairs").innerHTML = '<p>Something went wrong, try to hard refresh the page.</p>';
	}

	addLeftSideEvents();
}

/* the module runs once the page is parsed: no need to wait for the fonts and images */
init();
