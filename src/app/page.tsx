"use client";

import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import {
  saveCardsCache,
  getCardsCache,
  deleteCardsCache,
  saveAllCardsCache,
  getAllCardsCache,
  deleteAllCardsCache,
} from "@/lib/indexedDb";
import { v4 as uuidv4 } from "uuid";
import { toPng } from "html-to-image";
import DeckImageForSave from "@/components/DeckImageForSave";
import { FiArrowLeft } from "react-icons/fi";
import { generateDeckImage } from "@/lib/canvasTest";
import { jsPDF } from "jspdf";

export default function Home() {
  const isIOS =
  typeof navigator !== "undefined" &&
  /iPhone|iPad|iPod/.test(navigator.userAgent);
  const deckImageRef = useRef<HTMLDivElement>(null);
  const saveImageRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const [productCode, setProductCode] = useState("");
  const [productName, setProductName] = useState("");
  const [normalRarity, setNormalRarity] = useState("");
  const [parallelRarity, setParallelRarity] = useState("");
  const [officialUrl, setOfficialUrl] = useState("");
  const [products, setProducts] = useState<any[]>([]);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingProductId, setEditingProductId] = useState<number | null>(null);
  const [user, setUser] = useState<any>(null);
  const [role, setRole] = useState("");
  const [showCollectionCounts, setShowCollectionCounts] = useState(true);
  const [showCardNames, setShowCardNames] = useState(true);
  const [registrationApproval, setRegistrationApproval] = useState(false);
  const [pendingUsers, setPendingUsers] = useState<any[]>([]);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  

const [cardNo, setCardNo] = useState("");
const [cardName, setCardName] = useState("");
const [rarity, setRarity] = useState("");
const [imageUrl, setImageUrl] = useState("");
const [cards, setCards] = useState<any[]>([]);
const homeSearchRequestId = useRef(0);
const [deckSearchCards, setDeckSearchCards] = useState<any[]>([]);
const [rarityView, setRarityView] = useState<  "all" | "normal" | "parallel">("all");
const [specialParallelCardIds, setSpecialParallelCardIds] = useState<Set<number>>(new Set());
const [searchNo, setSearchNo] = useState("");
const [searchName, setSearchName] = useState("");
const [searchRarity, setSearchRarity] = useState("");
const [confirmCardDelete, setConfirmCardDelete] = useState(true);
const [manageSearchNation, setManageSearchNation] = useState("");
const [searchGrade,setSearchGrade]=useState("");
const [searchTrigger,setSearchTrigger]=useState("");
const [searchParallel,setSearchParallel]=useState("");
const [rarityList, setRarityList] = useState<string[]>([]);
const [imageFile, setImageFile] = useState<File | null>(null);
const [activeTab, setActiveTab] = useState("manage");
const [showBattleHistoryForm, setShowBattleHistoryForm] = useState(false);
const [editingBattleHistoryId, setEditingBattleHistoryId] = useState<string | null>(null);
const [battleHistory, setBattleHistory] = useState<any[]>([]);
const [showBattleStatsDetail, setShowBattleStatsDetail] = useState(false);
const [battlePlayedAt, setBattlePlayedAt] = useState(new Date().toISOString().slice(0, 16));
const [battleDeckId, setBattleDeckId] = useState("");
const [battleDeckName, setBattleDeckName] = useState("");
const [battleOpponentDeck, setBattleOpponentDeck] = useState("");
const [battleResult, setBattleResult] = useState("win");
const [battleTurnOrder, setBattleTurnOrder] = useState("first");
const [battleMemo, setBattleMemo] = useState("");
const [battleFormat, setBattleFormat] = useState("standard");
const [proxyCards, setProxyCards] = useState<{id: string; file: File; previewUrl: string; quantity: number}[]>([]);
const proxyPrintCards = proxyCards.flatMap((card) => Array.from({ length: card.quantity }, () => card));
const proxyPages: typeof proxyPrintCards[] = [];
for (let i = 0; i < proxyPrintCards.length; i += 9) {
  proxyPages.push(proxyPrintCards.slice(i, i + 9));
}
const createProxyPDF = async () => {
  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  for (let pageIndex = 0; pageIndex < proxyPages.length; pageIndex++) {
    if (pageIndex > 0) pdf.addPage();

    const page = proxyPages[pageIndex];

    for (let cardIndex = 0; cardIndex < page.length; cardIndex++) {
      const card = page[cardIndex];

      const column = cardIndex % 3;
      const row = Math.floor(cardIndex / 3);

      const x = 16.5 + column * 59;
      const y = 19.5 + row * 86;

      const imageData = await new Promise<string>((resolve, reject) => {
        const image = new Image();

        image.onload = () => {
          const canvas = document.createElement("canvas");
          canvas.width = image.naturalWidth;
          canvas.height = image.naturalHeight;

          const context = canvas.getContext("2d");

          if (!context) {
            reject(new Error("Canvas取得失敗"));
            return;
          }

          context.drawImage(image, 0, 0);
          resolve(canvas.toDataURL("image/jpeg", 0.95));
        };

        image.onerror = () => reject(new Error("画像読み込み失敗"));
        image.src = card.previewUrl;
      });

      pdf.addImage(imageData, "JPEG", x, y, 59, 86);
    }
  }

  pdf.save("proxy-cards.pdf");
};
const [showManageMenu, setShowManageMenu] = useState(false);
const [manageView, setManageView] = useState<"manage1" | "manage2" | "limitCards" | "temporaryCards">("manage1");
const [limitSearch, setLimitSearch] = useState("");
const [temporaryImageFiles, setTemporaryImageFiles] = useState<File[]>([]);
const [temporaryImagePreviews, setTemporaryImagePreviews] = useState<string[]>([]);
const [temporaryCards, setTemporaryCards] = useState<any[]>([]);
const [savingTemporaryCard, setSavingTemporaryCard] = useState(false);
const [focusState, setFocusState] = useState("");
const [limitCards, setLimitCards] = useState<any[]>([]);
const [selectedLimitCard, setSelectedLimitCard] = useState<any | null>(null);
const [banCards, setBanCards] = useState<any[]>([]);
const [limit1Cards, setLimit1Cards] = useState<any[]>([]);
const [limit2Cards, setLimit2Cards] = useState<any[]>([]);
const [limit3Cards, setLimit3Cards] = useState<any[]>([]);
const [selectionCard1, setSelectionCard1] = useState<any | null>(null);
const [selectionCard2, setSelectionCard2] = useState<any | null>(null);
const [selectionLimits, setSelectionLimits] = useState<any[]>([]);
const [banCardNames,setBanCardNames]=useState<string[]>([]);
const [limit1CardNames,setLimit1CardNames]=useState<string[]>([]);
const [limit2CardNames,setLimit2CardNames]=useState<string[]>([]);
const [limit3CardNames,setLimit3CardNames]=useState<string[]>([]);
const [selectionLimitNames,setSelectionLimitNames]=useState<any[]>([]);
const [deckView, setDeckView] = useState("list");
const [onePlayerMode, setOnePlayerMode] = useState(false);
const [deckName, setDeckName] = useState("");
const [savingDeckImage, setSavingDeckImage] = useState(false);
const [savedImageUrl, setSavedImageUrl] = useState<string | null>(null);
const [showSaveImage, setShowSaveImage] = useState(false);
const [previewImage, setPreviewImage] = useState<string | null>(null);
const [selectedDeck, setSelectedDeck] =useState<any>(null);
const [hideSameCard, setHideSameCard] = useState(false);
const [deckNation, setDeckNation] =useState("");
const [includeNationless, setIncludeNationless] = useState(false);
const [showTemporaryCards, setShowTemporaryCards] = useState(false);
const [decks, setDecks] = useState<any[]>([]);
const [decklogSelectMode, setDecklogSelectMode] = useState(false);
const [deckSearch, setDeckSearch] =useState("");
const [decklogResult, setDecklogResult] = useState<{id: string; url: string} | null>(null);
const [decklogCreating, setDecklogCreating] = useState(false);
const [decklogHelpOpen, setDecklogHelpOpen] = useState(false);
const [decklogHelpTab, setDecklogHelpTab] = useState<"ios" | "android">("ios");
const decklogBookmarklet = String.raw`javascript:(async()=>{try{const wait=ms=>new Promise(r=>setTimeout(r,ms));const id=new URL(location.href).searchParams.get("id");if(!id)throw Error("idがありません");const r=await fetch("https://cardvg.vercel.app/api/decklog-transfer?id="+encodeURIComponent(id));if(!r.ok)throw Error("転送データ取得失敗: "+r.status);const d=await r.json(),deck=d.deck_data;if(!deck)throw Error("デッキデータがありません");const regulation=document.querySelector('input[name="regulation"][value="D"]');if(regulation){regulation.click();await wait(1200)}const nation=[...document.querySelectorAll("select")].find(e=>[...e.options].some(o=>o.value===deck.nation));if(nation){nation.value=deck.nation;nation.dispatchEvent(new Event("change",{bubbles:true}));nation.dispatchEvent(new Event("input",{bubbles:true}));await wait(1200)}const input=()=>{const e=[...document.querySelectorAll("input")].find(e=>e.placeholder==="キーワードを入力");if(!e)throw Error("キーワード欄が見つかりません");return e};const setSearch=no=>{const i=input();i.focus();Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value").set.call(i,no);i.dispatchEvent(new InputEvent("input",{bubbles:true,inputType:"insertText",data:no}));i.dispatchEvent(new Event("change",{bubbles:true}));i.dispatchEvent(new KeyboardEvent("keyup",{bubbles:true,key:"7"}))};const findCard=no=>document.querySelector('img.card-search-item[title^="'+no+'"]');const selectLabel=t=>{const e=[...document.querySelectorAll("label")].find(e=>e.textContent?.trim()===t);if(!e)throw Error(t+"のlabelが見つかりません");e.click()};const registerCard=async(no,count)=>{setSearch(no);await wait(2000);let f=findCard(no);if(!f)throw Error(no+"のカードが見つかりません");f.click();await wait(500);for(let n=0;n<count;n++){f=findCard(no);if(!f)throw Error(no+"のカードが見つかりません");f.click();await wait(800)}};const registerList=async cards=>{const grouped=Object.values((cards||[]).reduce((a,c)=>{if(!c?.cardNo)return a;if(!a[c.cardNo])a[c.cardNo]={cardNo:c.cardNo,count:0};a[c.cardNo].count+=Number(c.count||1);return a},{})).sort((a,b)=>a.cardNo.localeCompare(b.cardNo,undefined,{numeric:true}));for(const c of grouped)await registerCard(c.cardNo,c.count);return grouped.reduce((s,c)=>s+c.count,0)};const ride=deck.ride||[];if(ride.length<5)throw Error("ライドデッキ5枚のデータがありません");await registerCard(ride[0].cardNo,1);selectLabel("グレード2");await wait(300);await registerCard(ride[1].cardNo,1);selectLabel("グレード1");await wait(300);await registerCard(ride[2].cardNo,1);selectLabel("グレード0");await wait(300);await registerCard(ride[3].cardNo,1);selectLabel("ライドデッキクレスト");await wait(300);await registerCard(ride[4].cardNo,1);selectLabel("通常デッキ");await wait(500);const main=await registerList(deck.main||[]);let g=0;if((deck.gDeck||[]).length){const e=document.querySelector('input[type="radio"][value="G"]');if(e){e.click();await wait(500);g=await registerList(deck.gDeck)}}let f=0;if((deck.finisherDeck||[]).length){const e=document.querySelector('input[type="radio"][value="F"]');if(e){e.click();await wait(500);f=await registerList(deck.finisherDeck)}}alert("自動登録が完了しました\n\nライドデッキ: 5枚\n通常デッキ: "+main+"枚\nGデッキ: "+g+"枚\n必殺技デッキ: "+f+"枚\n\nDECK LOGで内容を確認して手動保存してください")}catch(e){alert("エラー: "+e.message)}})()`;
const [deckRideG3Images,setDeckRideG3Images] = useState<any>({});
const [rideG3, setRideG3] = useState<any>(null);
const [rideG2, setRideG2] = useState<any>(null);
const [rideG1, setRideG1] = useState<any>(null);
const [rideG0, setRideG0] = useState<any>(null);
const [rideGenerator, setRideGenerator] = useState<any>(null);
const [rideSelectMode, setRideSelectMode] =useState<
    "g3" |
    "g2" |
    "g1" |
    "g0" |
    "generator" |
    null
  >(null);
const [deckMode, setDeckMode] = useState<
  "ride" |
  "main" |
  "gdeck"
| "finisher" 
>("ride");
const loadCardById = async (cardId: number) => {
  const { data, error } =
    await supabase
      .from("cards")
      .select("*")
      .eq("id", cardId)
      .single();
  if (error) {
    console.log(error);
    return null;
  }
  return data;
};
const loadTemporaryCardById = async (temporaryCardId: number | null) => {
  if (!temporaryCardId) return null;

  const { data, error } = await supabase
    .from("temporary_cards")
    .select("*")
    .eq("id", temporaryCardId)
    .single();

  if (error || !data) {
    console.log(error);
    return null;
  }

  return {
    ...data,
    id: `temporary-${data.id}`,
    temporaryCardId: data.id,
    card_no: `TEMP-${data.id}`,
    card_name: `仮カード ${data.id}`,
    isTemporaryCard: true,
  };
};
const refreshDeckCards = async (cards: any[]) => {
  if (!cards || cards.length === 0) return [];

  const normalCards = cards.filter(
    (card) => !card.isTemporaryCard
  );

  const ids = [
    ...new Set(
      normalCards.map((card) => card.id).filter(Boolean)
    ),
  ];

  if (ids.length === 0) return cards;

  const { data, error } = await supabase
    .from("cards")
    .select("*")
    .in("id", ids);

  if (error || !data) {
    console.log(error);
    return cards;
  }

  const map = new Map(
    data.map((card) => [card.id, card])
  );

  return cards.map((card) => {
    if (card.isTemporaryCard) return card;

    const refreshedCard = map.get(card.id);

    return refreshedCard
      ? { ...refreshedCard, displayOrder: card.displayOrder }
      : card;
  });
};
const [mainDeck, setMainDeck] = useState<any[]>([]);
const [onePlayerDeck, setOnePlayerDeck] = useState<any[]>([]);
const [isDeckTopRevealed, setIsDeckTopRevealed] = useState(false);
const [isDeckViewerOpen, setIsDeckViewerOpen] = useState(false);
const [isDeckViewSelectOpen, setIsDeckViewSelectOpen] = useState(false);
const [deckViewCount, setDeckViewCount] = useState("");
const [selectedDeckCardIndex, setSelectedDeckCardIndex] = useState<number | null>(null);
const [handCards, setHandCards] = useState<any[]>([]);
const [selectedHandCardIndex, setSelectedHandCardIndex] = useState<number | null>(null);
const [selectedRZone, setSelectedRZone] = useState<string | null>(null);
const [selectedOrderIndex, setSelectedOrderIndex] = useState<number | null>(null);
const [selectedMoveSource, setSelectedMoveSource] = useState<string | null>(null);
const [selectedMoveTarget, setSelectedMoveTarget] = useState<string | null>(null);

const selectMoveTarget = (target: string) => {

  // =========================
  // バインド
  // =========================
if (selectedMoveSource === "bind") {

  const isFaceDownBind = selectedBindZone === "faceDown";
  const currentBindCards = isFaceDownBind
    ? bindFaceDownCards
    : bindCards;

  const bindIndex =
    selectedBindIndex !== null
      ? selectedBindIndex
      : currentBindCards.length - 1;

  const card = currentBindCards[bindIndex];
  if (!card) return;

  const removeBindCard = () => {
    if (isFaceDownBind) {
      setBindFaceDownCards((prev) =>
        prev.filter((_, index) => index !== bindIndex)
      );
    } else {
      setBindCards((prev) =>
        prev.filter((_, index) => index !== bindIndex)
      );
    }

    setSelectedBindIndex(null);
    setSelectedBindZone(null);
    setSelectedMoveSource(null);
    setIsBindViewerOpen(false);
  };

  // バインド → 手札
  if (target === "hand") {
    setHandCards((prev) => [card, ...prev]);
    removeBindCard();
  }

    // バインド → ダメージ
    else if (target === "damage") {
      setDamageCards((prev) => [...prev, card]);
      removeBindCard();
    }

    // バインド → オーダー
else if (target === "order") {
  setOrderCard((prev) => [...prev, card]);
  removeBindCard();
}

    // バインド → 山札上
    else if (target === "deckTop") {
      setOnePlayerDeck((prev) => [card, ...prev]);
      removeBindCard();
    }

    // バインド → 山札下
    else if (target === "deckBottom") {
      setOnePlayerDeck((prev) => [...prev, card]);
      removeBindCard();
    }

    // バインド → ドロップ
    else if (target === "drop") {
      setDropCards((prev) => [...prev, card]);
      removeBindCard();
    }

   // バインド → トリガー
else if (target === "trigger") {
  if (triggerCard) return;

  setTriggerCard(card);
  removeBindCard();
}

// バインド → V
else if (target === "vanguard") {
  if (vanguardCard) return;

  setVanguardCard(card);
  removeBindCard();
}

// バインド → R
else if (target === "frontLeft") {
  if (frontLeftRCard) {
    setDropCards((prev) => [...prev, frontLeftRCard]);
  }

  setFrontLeftRCard(card);
  removeBindCard();
}

else if (target === "frontRight") {
  if (frontRightRCard) {
    setDropCards((prev) => [...prev, frontRightRCard]);
  }

  setFrontRightRCard(card);
  removeBindCard();
}

else if (target === "backLeft") {
  if (backLeftRCard) {
    setDropCards((prev) => [...prev, backLeftRCard]);
  }

  setBackLeftRCard(card);
  removeBindCard();
}

else if (target === "backCenter") {
  if (backCenterRCard) {
    setDropCards((prev) => [...prev, backCenterRCard]);
  }

  setBackCenterRCard(card);
  removeBindCard();
}

else if (target === "backRight") {
  if (backRightRCard) {
    setDropCards((prev) => [...prev, backRightRCard]);
  }

  setBackRightRCard(card);
  removeBindCard();
}

    else {
      return;
    }

    setSelectedMoveSource(null);
    setSelectedMoveTarget(null);
    return;
  }

// =========================
// 山札
// =========================
if (selectedMoveSource === "deck" && selectedDeckCardIndex !== null) {
  const card = onePlayerDeck[selectedDeckCardIndex];
  if (!card) return;

  if (target === "hand") {
    setHandCards((prev) => [card, ...prev]);
  } else if (target === "trigger") {
    if (triggerCard) return;
    setTriggerCard(card);
  } else if (target === "damage") {
    setDamageCards((prev) => [...prev, card]);
  } else if (target === "order") {
    setOrderCard((prev) => [...prev, card]);
  } else if (target === "bind") {
  setBindCards((prev) => [...prev, card]);
} else if (target === "excluded") {
  setExcludedCards((prev) => [...prev, card]);
} else if (target === "soul") {
  setSoulCards((prev) => [...prev, card]);
} else if (target === "deckTop") {
    setOnePlayerDeck((prev) => [card, ...prev.filter((_, index) => index !== selectedDeckCardIndex)]);
    setSelectedDeckCardIndex(null);
    setSelectedMoveSource(null);
    setSelectedMoveTarget(null);
    return;
  } else if (target === "deckBottom") {
    setOnePlayerDeck((prev) => [...prev.filter((_, index) => index !== selectedDeckCardIndex), card]);
    setSelectedDeckCardIndex(null);
    setSelectedMoveSource(null);
    setSelectedMoveTarget(null);
    return;
} else if (target === "vanguard") {
  const currentVanguard =
    vanguardCard ??
    (rideGrade === 0 ? rideG0 :
     rideGrade === 1 ? rideG1 :
     rideGrade === 2 ? rideG2 :
     rideG3);

  if (currentVanguard) {
    setSoulCards((prev) => [...prev, currentVanguard]);
  }

  setVanguardCard(card);
} else if (target === "frontLeft") {
  if (frontLeftRCard) {
    setDropCards((prev) => [...prev, frontLeftRCard]);
  }
  setFrontLeftRCard(card);
} else if (target === "frontRight") {
  if (frontRightRCard) {
    setDropCards((prev) => [...prev, frontRightRCard]);
  }
  setFrontRightRCard(card);
} else if (target === "backLeft") {
  if (backLeftRCard) {
    setDropCards((prev) => [...prev, backLeftRCard]);
  }
  setBackLeftRCard(card);
} else if (target === "backCenter") {
  if (backCenterRCard) {
    setDropCards((prev) => [...prev, backCenterRCard]);
  }
  setBackCenterRCard(card);
} else if (target === "backRight") {
  if (backRightRCard) {
    setDropCards((prev) => [...prev, backRightRCard]);
  }
  setBackRightRCard(card);
  } else {
    return;
  }

  setOnePlayerDeck((prev) =>
    prev.filter((_, index) => index !== selectedDeckCardIndex)
  );

  setSelectedDeckCardIndex(null);
  setSelectedMoveSource(null);
  setSelectedMoveTarget(null);
  return;
}

  // =========================
  // ドロップ
  // =========================
  if (selectedMoveSource === "drop" && selectedDropIndex !== null) {

    const card = dropCards[selectedDropIndex];
    if (!card) return;

    if (target === "hand") {
      setHandCards((prev) => [card, ...prev]);
    }

    else if (target === "damage") {
      setDamageCards((prev) => [...prev, card]);
    }

    else if (target === "trigger") {
    if (triggerCard) return;

    setTriggerCard(card);
    }

else if (target === "order") {
  setOrderCard((prev) => [...prev, card]);
}

    else if (target === "deckTop") {
      setOnePlayerDeck((prev) => [card, ...prev]);
    }

    else if (target === "deckBottom") {
      setOnePlayerDeck((prev) => [...prev, card]);
    }

else if (target === "bind") {
  setBindCards((prev) => [...prev, card]);
}

else if (target === "excluded") {
  setExcludedCards((prev) => [...prev, card]);
}

else if (target === "vanguard") {
  const currentVanguard =
    vanguardCard ??
    (rideGrade === 0 ? rideG0 :
     rideGrade === 1 ? rideG1 :
     rideGrade === 2 ? rideG2 :
     rideG3);

  if (currentVanguard) {
    setSoulCards((prev) => [...prev, currentVanguard]);
  }

  setVanguardCard(card);
}

else if (target === "frontLeft") {
  if (frontLeftRCard) {
    setDropCards((prev) => [...prev, frontLeftRCard]);
  }

  setFrontLeftRCard(card);
}

else if (target === "frontRight") {
  if (frontRightRCard) {
    setDropCards((prev) => [...prev, frontRightRCard]);
  }

  setFrontRightRCard(card);
}

else if (target === "backLeft") {
  if (backLeftRCard) {
    setDropCards((prev) => [...prev, backLeftRCard]);
  }

  setBackLeftRCard(card);
}

else if (target === "backCenter") {
  if (backCenterRCard) {
    setDropCards((prev) => [...prev, backCenterRCard]);
  }

  setBackCenterRCard(card);
}

else if (target === "backRight") {
  if (backRightRCard) {
    setDropCards((prev) => [...prev, backRightRCard]);
  }

  setBackRightRCard(card);
}

else {
  return;
}

    setDropCards((prev) =>
      prev.filter((_, index) => index !== selectedDropIndex)
    );

    setSelectedDropIndex(null);
    setSelectedMoveSource(null);
    setSelectedMoveTarget(null);
    return;
  }


  // =========================
  // ダメージ
  // =========================
if (selectedMoveSource === "damage" && selectedDamageIndex !== null) {
  const card = damageCards[selectedDamageIndex];
  if (!card) return;

  if (target === "hand") {
    setHandCards((prev) => [card, ...prev]);
    setFaceDownCards((prev) => {
  const next = new Map(prev);
  next.delete(card);
  return next;
});
  }

  else if (target === "bind") {
    setBindCards((prev) => [...prev, card]);
    setFaceDownCards((prev) => {
  const next = new Map(prev);
  next.delete(card);
  return next;
});
  }

else if (target === "drop") {
  setDropCards((prev) => [...prev, card]);
  setFaceDownCards((prev) => {
    const next = new Map(prev);
    next.delete(card);
    return next;
  });
}

else if (target === "excluded") {
  setExcludedCards((prev) => [...prev, card]);
  setFaceDownCards((prev) => {
    const next = new Map(prev);
    next.delete(card);
    return next;
  });
}

else if (target === "trigger") {
  if (triggerCard) return;
  setTriggerCard(card);
  setFaceDownCards((prev) => {
  const next = new Map(prev);
  next.delete(card);
  return next;
});
}
  else if (target === "deckTop") {
    setOnePlayerDeck((prev) => [card, ...prev]);
    setFaceDownCards((prev) => {
  const next = new Map(prev);
  next.delete(card);
  return next;
});
  }

  else if (target === "deckBottom") {
    setOnePlayerDeck((prev) => [...prev, card]);
    setFaceDownCards((prev) => {
  const next = new Map(prev);
  next.delete(card);
  return next;
});
  }

else if (target === "order") {
  setOrderCard((prev) => [...prev, card]);
  setFaceDownCards((prev) => {
  const next = new Map(prev);
  next.delete(card);
  return next;
});
}

else if (
  target === "frontLeft" ||
  target === "frontRight" ||
  target === "backLeft" ||
  target === "backCenter" ||
  target === "backRight"
) {
  if (target === "frontLeft") {
    if (frontLeftRCard) {
      setDropCards((prev) => [...prev, frontLeftRCard]);
    }
    setFrontLeftRCard(card);
  }

  if (target === "frontRight") {
    if (frontRightRCard) {
      setDropCards((prev) => [...prev, frontRightRCard]);
    }
    setFrontRightRCard(card);
  }

  if (target === "backLeft") {
    if (backLeftRCard) {
      setDropCards((prev) => [...prev, backLeftRCard]);
    }
    setBackLeftRCard(card);
  }

  if (target === "backCenter") {
    if (backCenterRCard) {
      setDropCards((prev) => [...prev, backCenterRCard]);
    }
    setBackCenterRCard(card);
  }

  if (target === "backRight") {
    if (backRightRCard) {
      setDropCards((prev) => [...prev, backRightRCard]);
    }
    setBackRightRCard(card);
  }

setFaceDownCards((prev) => {
  const next = new Map(prev);
  next.delete(card);
  return next;
});
}
else {
  return;
}

  setDamageCards((prev) =>
    prev.filter((_, index) => index !== selectedDamageIndex)
  );

  setSelectedDamageIndex(null);
  setSelectedMoveSource(null);
  setSelectedMoveTarget(null);
  return;
}


  // =========================
  // トリガー
  // =========================
  if (selectedMoveSource === "trigger" && triggerCard) {

    const card = triggerCard;

    if (target === "hand") {
      setHandCards((prev) => [card, ...prev]);
    }

    else if (target === "bind") {
      setBindCards((prev) => [...prev, card]);
    }

    else if (target === "damage") {
      setDamageCards((prev) => [...prev, card]);
    }

    else if (target === "drop") {
      setDropCards((prev) => [...prev, card]);
    }

    else if (target === "deckTop") {
      setOnePlayerDeck((prev) => [card, ...prev]);
    }

    else if (target === "deckBottom") {
      setOnePlayerDeck((prev) => [...prev, card]);
    }

else if (target === "order") {
  setOrderCard((prev) => [...prev, card]);
}

    else {
      return;
    }

    setTriggerCard(null);
    setSelectedMoveSource(null);
    setSelectedMoveTarget(null);
    return;
  }
  
// =========================
// V → R
// =========================
if (
  selectedMoveSource === "vanguard" &&
  ["frontLeft", "frontRight", "backLeft", "backCenter", "backRight"].includes(target)
) {
  const card =
    vanguardCard ??
    (rideGrade === 0 ? rideG0 :
     rideGrade === 1 ? rideG1 :
     rideGrade === 2 ? rideG2 :
     rideG3);

  if (!card) return;

  const sourceRested = restedZones.has("vanguard");

  if (target === "frontLeft") {
    if (frontLeftRCard) return;
    setFrontLeftRCard(card);
  } else if (target === "frontRight") {
    if (frontRightRCard) return;
    setFrontRightRCard(card);
  } else if (target === "backLeft") {
    if (backLeftRCard) return;
    setBackLeftRCard(card);
  } else if (target === "backCenter") {
    if (backCenterRCard) return;
    setBackCenterRCard(card);
  } else if (target === "backRight") {
    if (backRightRCard) return;
    setBackRightRCard(card);
  }

  if (vanguardCard) {
  setVanguardCard(null);
} else if (rideGrade === 0) {
  setRideG0(null);
} else if (rideGrade === 1) {
  setRideG1(null);
} else if (rideGrade === 2) {
  setRideG2(null);
} else if (rideGrade === 3) {
  setRideG3(null);
}

  setRestedZones((prev) => {
    const next = new Set(prev);

    next.delete("vanguard");
    next.delete(target);

    if (sourceRested) {
      next.add(target);
    }

    return next;
  });

  setSelectedMoveSource(null);
  setSelectedRZone(null);
  setSelectedMoveTarget(null);

  return;
}

  // =========================
  // オーダー
  // =========================
if (selectedMoveSource === "order" && selectedOrderIndex !== null) {

  const card = orderCard[selectedOrderIndex];
  if (!card) return;

    if (target === "hand") {
      setHandCards((prev) => [card, ...prev]);
      setFaceDownCards((prev) => {
  const next = new Map(prev);
  next.delete(card);
  return next;
});
    }

    else if (target === "bind") {
      setBindCards((prev) => [...prev, card]);
      setFaceDownCards((prev) => {
  const next = new Map(prev);
  next.delete(card);
  return next;
});
    }

    else if (target === "damage") {
      setDamageCards((prev) => [...prev, card]);
      setFaceDownCards((prev) => {
  const next = new Map(prev);
  next.delete(card);
  return next;
});
    }

else if (target === "drop") {
  setDropCards((prev) => [...prev, card]);
  setFaceDownCards((prev) => {
    const next = new Map(prev);
    next.delete(card);
    return next;
  });
}

else if (target === "excluded") {
  setExcludedCards((prev) => [...prev, card]);
  setFaceDownCards((prev) => {
    const next = new Map(prev);
    next.delete(card);
    return next;
  });
}

else if (target === "deckTop") {
      setOnePlayerDeck((prev) => [card, ...prev]);
      setFaceDownCards((prev) => {
  const next = new Map(prev);
  next.delete(card);
  return next;
});
    }

    else if (target === "deckBottom") {
      setOnePlayerDeck((prev) => [...prev, card]);
      setFaceDownCards((prev) => {
  const next = new Map(prev);
  next.delete(card);
  return next;
});
    }

else if (target === "vanguard") {
  const currentVanguard =
    vanguardCard ??
    (rideGrade === 0 ? rideG0 :
     rideGrade === 1 ? rideG1 :
     rideGrade === 2 ? rideG2 :
     rideG3);

  if (currentVanguard) {
    setSoulCards((prev) => [...prev, currentVanguard]);
  }

setVanguardCard(card);

setFaceDownCards((prev) => {
  const next = new Map(prev);
  next.delete(card);
  return next;
});
}

else if (
  target === "frontLeft" ||
  target === "frontRight" ||
  target === "backLeft" ||
  target === "backCenter" ||
  target === "backRight"
) {
  if (target === "frontLeft") {
    if (frontLeftRCard) {
      setDropCards((prev) => [...prev, frontLeftRCard]);
    }
    setFrontLeftRCard(card);
  }

  if (target === "frontRight") {
    if (frontRightRCard) {
      setDropCards((prev) => [...prev, frontRightRCard]);
    }
    setFrontRightRCard(card);
  }

  if (target === "backLeft") {
    if (backLeftRCard) {
      setDropCards((prev) => [...prev, backLeftRCard]);
    }
    setBackLeftRCard(card);
  }

  if (target === "backCenter") {
    if (backCenterRCard) {
      setDropCards((prev) => [...prev, backCenterRCard]);
    }
    setBackCenterRCard(card);
  }

  if (target === "backRight") {
    if (backRightRCard) {
      setDropCards((prev) => [...prev, backRightRCard]);
    }
    setBackRightRCard(card);
  }

setFaceDownCards((prev) => {
  const next = new Map(prev);
  next.delete(card);
  return next;
});
}

else {
  return;
}
setOrderCard((prev) => prev.filter((_, index) => index !== selectedOrderIndex));
setSelectedOrderIndex(null);
setSelectedMoveSource(null);
setSelectedMoveTarget(null);
return;
  }

// =========================
// R → 除外
// =========================
if (selectedRZone === "frontLeft" && frontLeftRCard && target === "excluded") {
  setExcludedCards((prev) => [...prev, frontLeftRCard]);
  setFrontLeftRCard(null);
  setSelectedRZone(null);
  setSelectedMoveSource(null);
  setSelectedMoveTarget(null);
  return;
}

if (selectedRZone === "frontRight" && frontRightRCard && target === "excluded") {
  setExcludedCards((prev) => [...prev, frontRightRCard]);
  setFrontRightRCard(null);
  setSelectedRZone(null);
  setSelectedMoveSource(null);
  setSelectedMoveTarget(null);
  return;
}

if (selectedRZone === "backLeft" && backLeftRCard && target === "excluded") {
  setExcludedCards((prev) => [...prev, backLeftRCard]);
  setBackLeftRCard(null);
  setSelectedRZone(null);
  setSelectedMoveSource(null);
  setSelectedMoveTarget(null);
  return;
}

if (selectedRZone === "backCenter" && backCenterRCard && target === "excluded") {
  setExcludedCards((prev) => [...prev, backCenterRCard]);
  setBackCenterRCard(null);
  setSelectedRZone(null);
  setSelectedMoveSource(null);
  setSelectedMoveTarget(null);
  return;
}

if (selectedRZone === "backRight" && backRightRCard && target === "excluded") {
  setExcludedCards((prev) => [...prev, backRightRCard]);
  setBackRightRCard(null);
  setSelectedRZone(null);
  setSelectedMoveSource(null);
  setSelectedMoveTarget(null);
  return;
}

// =========================
// R → 各領域
// =========================
if (selectedRZone) {

  const rCards: Record<string, any> = {
    frontLeft: frontLeftRCard,
    frontRight: frontRightRCard,
    backLeft: backLeftRCard,
    backCenter: backCenterRCard,
    backRight: backRightRCard,
  };

  const card = rCards[selectedRZone];
  if (!card) return;

  // =========================
  // R → R（入れ替え）
  // =========================
  if (
    target === "frontLeft" ||
    target === "frontRight" ||
    target === "backLeft" ||
    target === "backCenter" ||
    target === "backRight"
  ) {

    const targetCard = rCards[target];

    // 移動元と移動先が同じ場合
    if (selectedRZone === target) {
      return;
    }
const sourceRested = restedZones.has(selectedRZone);
const targetRested = restedZones.has(target);
setFaceDownCards((prev) => {
  const next = new Map(prev);
  next.delete(card);
  if (targetCard) next.delete(targetCard);
  return next;
});
    if (target === "frontLeft") {
      setFrontLeftRCard(card);
    }

    if (target === "frontRight") {
      setFrontRightRCard(card);
    }

    if (target === "backLeft") {
      setBackLeftRCard(card);
    }

    if (target === "backCenter") {
      setBackCenterRCard(card);
    }

    if (target === "backRight") {
      setBackRightRCard(card);
    }

    // 移動先にあったカードを移動元へ
    if (selectedRZone === "frontLeft") {
      setFrontLeftRCard(targetCard);
    }

    if (selectedRZone === "frontRight") {
      setFrontRightRCard(targetCard);
    }

    if (selectedRZone === "backLeft") {
      setBackLeftRCard(targetCard);
    }

    if (selectedRZone === "backCenter") {
      setBackCenterRCard(targetCard);
    }

    if (selectedRZone === "backRight") {
      setBackRightRCard(targetCard);
    }

setRestedZones((prev) => {
  const next = new Set(prev);

  next.delete(selectedRZone);
  next.delete(target);

  if (sourceRested) {
    next.add(target);
  }

  if (targetRested) {
    next.add(selectedRZone);
  }

  return next;
});

    setSelectedRZone(null);
    setSelectedMoveSource(null);
    setSelectedMoveTarget(null);
    return;
  }

  // =========================
  // R → その他
  // =========================
  if (target === "vanguard") {
  const currentVanguard =
    vanguardCard ??
    (rideGrade === 0 ? rideG0 :
     rideGrade === 1 ? rideG1 :
     rideGrade === 2 ? rideG2 :
     rideG3);

if (currentVanguard) return;

setVanguardCard(card);

setFaceDownCards((prev) => {
  const next = new Map(prev);
  next.delete(card);
  return next;
});

setRestedZones((prev) => {
    const next = new Set(prev);

    next.delete("vanguard");

    if (prev.has(selectedRZone)) {
      next.add("vanguard");
    }
    return next;
  });

  if (selectedRZone === "frontLeft") setFrontLeftRCard(null);
  if (selectedRZone === "frontRight") setFrontRightRCard(null);
  if (selectedRZone === "backLeft") setBackLeftRCard(null);
  if (selectedRZone === "backCenter") setBackCenterRCard(null);
  if (selectedRZone === "backRight") setBackRightRCard(null);

  setSelectedRZone(null);
  setSelectedMoveSource(null);
  setSelectedMoveTarget(null);
  return;
}
  if (target === "hand") {
    setHandCards((prev) => [card, ...prev]);
  }

  else if (target === "bind") {
    setBindCards((prev) => [...prev, card]);
  }

  else if (target === "damage") {
    setDamageCards((prev) => [...prev, card]);
  }

  else if (target === "drop") {
    setDropCards((prev) => [...prev, card]);
  }

  else if (target === "deckTop") {
    setOnePlayerDeck((prev) => [card, ...prev]);
  }

  else if (target === "deckBottom") {
    setOnePlayerDeck((prev) => [...prev, card]);
  }

  else if (target === "order") {
    setOrderCard((prev) => [...prev, card]);
  }

  else {
    return;
  }

setFaceDownCards((prev) => {
  const next = new Map(prev);
  next.delete(card);
  return next;
});

setRestedZones((prev) => {
  const next = new Set(prev);
  if (selectedRZone) {
    next.delete(selectedRZone);
  }
  return next;
});

  if (selectedRZone === "frontLeft") setFrontLeftRCard(null);
  if (selectedRZone === "frontRight") setFrontRightRCard(null);
  if (selectedRZone === "backLeft") setBackLeftRCard(null);
  if (selectedRZone === "backCenter") setBackCenterRCard(null);
  if (selectedRZone === "backRight") setBackRightRCard(null);

  setSelectedRZone(null);
  setSelectedMoveSource(null);
  setSelectedMoveTarget(null);
  return;
}


  // =========================
  // 手札
  // =========================
  if (selectedHandCardIndex !== null) {

    const card = handCards[selectedHandCardIndex];
    if (!card) return;

    if (target === "bind") {
  setBindCards((prev) => [...prev, card]);
}

else if (target === "damage") {
  setDamageCards((prev) => [...prev, card]);
}

else if (target === "trigger") {
  if (triggerCard) return;
  setTriggerCard(card);
}

else if (target === "drop") {
  setDropCards((prev) => [...prev, card]);
}

else if (target === "excluded") {
  setExcludedCards((prev) => [...prev, card]);
}

else if (target === "deckTop") {
  setOnePlayerDeck((prev) => [card, ...prev]);
}

    else if (target === "deckBottom") {
      setOnePlayerDeck((prev) => [...prev, card]);
    }

else if (target === "order") {
  setOrderCard((prev) => [...prev, card]);
}

    else if (
      target === "frontLeft" ||
      target === "frontRight" ||
      target === "backLeft" ||
      target === "backCenter" ||
      target === "backRight"
    ) {

      if (target === "frontLeft") {
        if (frontLeftRCard) return;
        setFrontLeftRCard(card);
      }

      if (target === "frontRight") {
        if (frontRightRCard) return;
        setFrontRightRCard(card);
      }

      if (target === "backLeft") {
        if (backLeftRCard) return;
        setBackLeftRCard(card);
      }

      if (target === "backCenter") {
        if (backCenterRCard) return;
        setBackCenterRCard(card);
      }

      if (target === "backRight") {
        if (backRightRCard) return;
        setBackRightRCard(card);
      }

    }

    else {
      return;
    }

    setHandCards((prev) =>
      prev.filter((_, index) => index !== selectedHandCardIndex)
    );

    setSelectedHandCardIndex(null);
    setSelectedMoveSource(null);
    setSelectedMoveTarget(null);
    return;
  }


  // 移動先を記憶
  setSelectedMoveTarget(target);
};
const [selectedDamageIndex, setSelectedDamageIndex] = useState<number | null>(null);
const [frontLeftRCard, setFrontLeftRCard] = useState<any | null>(null);
const [frontRightRCard, setFrontRightRCard] = useState<any | null>(null);
const [backLeftRCard, setBackLeftRCard] = useState<any | null>(null);
const [backCenterRCard, setBackCenterRCard] = useState<any | null>(null);
const [backRightRCard, setBackRightRCard] = useState<any | null>(null);
const drawCard = () => {
  if (onePlayerDeck.length === 0) return;

  const [drawnCard, ...remainingDeck] = onePlayerDeck;

  setOnePlayerDeck(remainingDeck);
  setHandCards((prev) => [...prev, drawnCard]);
};
const shuffleDeck = () => {
  setOnePlayerDeck((prev) => {
    const shuffled = [...prev];

    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    return shuffled;
  });
};
const resetOnePlayerBoard = async () => {
  if (!selectedDeck) return;

  const refreshedDeck = await refreshDeckCards(
    selectedDeck.main_deck || []
  );

  const shuffledDeck = [...refreshedDeck];

  for (let i = shuffledDeck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffledDeck[i], shuffledDeck[j]] = [shuffledDeck[j], shuffledDeck[i]];
  }

  const initialHand = shuffledDeck.slice(0, 5);
  const remainingDeck = shuffledDeck.slice(5);

  setHandCards(initialHand);
  setOnePlayerDeck(remainingDeck);

  setRideGrade(0);
  setVanguardCard(null);

  setSoulCards([]);
  setDamageCards([]);
  setOrderCard([]);
  setTriggerCard(null);
setDropCards([]);
setBindCards([]);
setBindFaceDownCards([]);

setFrontLeftRCard(null);
  setFrontRightRCard(null);
  setBackLeftRCard(null);
  setBackCenterRCard(null);
  setBackRightRCard(null);

  setSelectedHandCardIndex(null);
  setSelectedDamageIndex(null);
  setSelectedOrderIndex(null);
  setSelectedSoulIndex(null);
  setSelectedDropIndex(null);
  setSelectedRZone(null);
  setSelectedMoveSource(null);
  setSelectedMoveTarget(null);
  setSelectedDeckCardIndex(null);

  setIsDeckTopRevealed(false);
  setIsDeckViewerOpen(false);
  setIsDeckViewSelectOpen(false);
  setIsSoulViewerOpen(false);
  setIsDropViewerOpen(false);
};
const [gDeck, setGDeck] = useState<any[]>([]);
const [finisherDeck, setFinisherDeck] = useState<any[]>([]);
const [damageCards, setDamageCards] = useState<any[]>([]);
const [rideGrade, setRideGrade] = useState(0);
const [vanguardCard, setVanguardCard] = useState<any | null>(null);
const [movedRideVanguard, setMovedRideVanguard] = useState<any | null>(null);
const [soulCards, setSoulCards] = useState<any[]>([]);
const [isSoulViewerOpen, setIsSoulViewerOpen] = useState(false);
const [selectedSoulIndex, setSelectedSoulIndex] = useState<number | null>(null);
const [restedZones, setRestedZones] = useState<Set<string>>(new Set());
const [faceDownCards, setFaceDownCards] = useState<Map<any, string>>(new Map());

const toggleFaceDown = (card: any, zone: string) => {
  if (!card) return;

  setFaceDownCards((prev) => {
    const next = new Map(prev);
    const currentZone = next.get(card);

    if (currentZone === zone) {
      next.delete(card);
    } else {
      next.set(card, zone);
    }

    return next;
  });
};

const clearCardSelections = () => {
  setSelectedHandCardIndex(null);
  setSelectedOrderIndex(null);
  setSelectedDamageIndex(null);
  setSelectedRZone(null);
  setSelectedMoveSource(null);
  setSelectedMoveTarget(null);
};

const handleRestStand = () => {
  let zone: string | null = null;

if (selectedMoveSource === "order" && selectedOrderIndex !== null) {
  zone = `order-${selectedOrderIndex}`;
  } else if (selectedMoveSource === "vanguard") {
    zone = "vanguard";
  } else if (selectedRZone) {
    zone = selectedRZone;
  }

  if (!zone) return;

  setRestedZones((prev) => {
    const next = new Set(prev);

    if (next.has(zone)) {
      next.delete(zone);
    } else {
      next.add(zone);
    }

    return next;
  });

setSelectedMoveSource(null);
setSelectedRZone(null);
setSelectedOrderIndex(null);
};
const clearRestedZone = (zone: string) => {
  setRestedZones((prev) => {
    const next = new Set(prev);
    next.delete(zone);
    return next;
  });
};
const [orderCard, setOrderCard] = useState<any[]>([]);
const [triggerCard, setTriggerCard] = useState<any | null>(null);
const [dropCards, setDropCards] = useState<any[]>([]);
const [excludedCards, setExcludedCards] = useState<any[]>([]);
const [isExcludedViewerOpen, setIsExcludedViewerOpen] = useState(false);
const [bindCards, setBindCards] = useState<any[]>([]);
const [bindFaceDownCards, setBindFaceDownCards] = useState<any[]>([]);
const [isBindViewerOpen, setIsBindViewerOpen] = useState(false);
const [selectedBindIndex, setSelectedBindIndex] = useState<number | null>(null);
const [selectedBindZone, setSelectedBindZone] = useState<"normal" | "faceDown" | null>(null);
const [isDropViewerOpen, setIsDropViewerOpen] = useState(false);
const [selectedDropIndex, setSelectedDropIndex] = useState<number | null>(null);
const selectedRestedZone =
  selectedMoveSource === "order" && selectedOrderIndex !== null
    ? `order-${selectedOrderIndex}`
    : selectedMoveSource === "vanguard"
    ? "vanguard"
    : selectedRZone ?? null;

const isSelectedCardRested =
  selectedRestedZone !== null && restedZones.has(selectedRestedZone);
const displayedVanguard =
  vanguardCard ??
  (rideGrade === 0 ? rideG0 :
   rideGrade === 1 ? rideG1 :
   rideGrade === 2 ? rideG2 :
   rideG3);

console.log("表示状態", {
  displayedVanguard,
  vanguardCard,
  frontLeftRCard,
  movedRideVanguard,
  rideG2,
});
const selectedFaceDownCard =
  selectedMoveSource === "order" && selectedOrderIndex !== null
    ? orderCard[selectedOrderIndex]
    : selectedMoveSource === "damage" && selectedDamageIndex !== null
    ? damageCards[selectedDamageIndex]
    : selectedMoveSource === "vanguard"
    ? displayedVanguard
    : selectedRZone === "frontLeft"
    ? frontLeftRCard
    : selectedRZone === "frontRight"
    ? frontRightRCard
    : selectedRZone === "backLeft"
    ? backLeftRCard
    : selectedRZone === "backCenter"
    ? backCenterRCard
    : selectedRZone === "backRight"
    ? backRightRCard
    : null;

const selectedFaceDownZone =
  selectedMoveSource === "order"
    ? "order"
    : selectedMoveSource === "damage"
    ? "damage"
    : selectedMoveSource === "vanguard"
    ? "vanguard"
    : selectedRZone ?? null;

const isSelectedCardFaceDown =
  selectedFaceDownCard !== null &&
  selectedFaceDownZone !== null &&
  faceDownCards.get(selectedFaceDownCard) === selectedFaceDownZone;
const mainDeckGrouped =Object.values(mainDeck.reduce((acc: any, card: any) => {const key =`${card.card_name}_${card.card_no}`;if (!acc[key]) {acc[key] = 
{card,count: 0};}acc[key].count++;return acc;},{}));
const displayMainDeckGrouped = [
...mainDeckGrouped.filter((item:any)=>Number(item.card.grade)===3 &&item.card.card_type==="ノーマルユニット"),
...mainDeckGrouped.filter((item:any)=>Number(item.card.grade)===2 &&item.card.card_type==="ノーマルユニット"),
...mainDeckGrouped.filter((item:any)=>Number(item.card.grade)===1 &&item.card.card_type==="ノーマルユニット"),
...mainDeckGrouped.filter((item:any)=>Number(item.card.grade)===0 &&item.card.card_type==="ノーマルユニット"),
...mainDeckGrouped.filter((item:any)=>Number(item.card.grade)===0 &&item.card.card_type==="トリガーユニット" &&item.card.trigger_type==="クリティカルトリガー＋10000"),
...mainDeckGrouped.filter((item:any)=>Number(item.card.grade)===0 &&item.card.card_type==="トリガーユニット" &&item.card.trigger_type==="ドロートリガー＋10000"),
...mainDeckGrouped.filter(
(item:any)=>
Number(item.card.grade)===0 &&
item.card.card_type==="トリガーユニット" &&
item.card.trigger_type==="フロントトリガー＋10000"
),

...mainDeckGrouped.filter(
(item:any)=>
Number(item.card.grade)===0 &&
item.card.card_type==="トリガーユニット" &&
item.card.trigger_type==="スタンドトリガー＋10000"
),

...mainDeckGrouped.filter(
(item:any)=>
Number(item.card.grade)===0 &&
item.card.card_type==="トリガーユニット" &&
item.card.trigger_type==="ヒールトリガー＋10000"
),

...mainDeckGrouped.filter(
(item:any)=>
Number(item.card.grade)===0 &&
item.card.card_type==="トリガーユニット" &&
item.card.trigger_type==="オーバートリガー＋100000000"
),

...mainDeckGrouped.filter(
(item:any)=>
item.card.card_type==="トリガーオーダー"
),

...mainDeckGrouped.filter(
(item:any)=>
item.card.card_type==="ノーマルオーダー"
),

...mainDeckGrouped.filter(
(item:any)=>
item.card.card_type==="ブリッツオーダー"
),

...mainDeckGrouped.filter(
(item:any)=>
item.card.card_type==="セットオーダー"
),

...mainDeckGrouped.filter(
(item:any)=>item.card.isTemporaryCard
)

].sort(
  (a: any, b: any) =>
    (a.card.displayOrder ?? 999999) -
    (b.card.displayOrder ?? 999999)
);



const gDeckGrouped: any[] =
Object.values(
  gDeck.reduce(
    (acc: any, card: any) => {
      const key = `${card.card_name}_${card.card_no}`;

      if (!acc[key]) {
        acc[key] = {
          card,
          count: 0
        };
      }

      acc[key].count++;

      return acc;
    },
    {}
  )
) as any[];

const finisherDeckGrouped: any[] =
Object.values(
  finisherDeck.reduce(
    (acc: any, card: any) => {
      const key = `${card.card_name}_${card.card_no}`;

      if (!acc[key]) {
        acc[key] = {
          card,
          count: 0
        };
      }

      acc[key].count++;

      return acc;
    },
    {}
  )
) as any[];

const checkDeckLimit = (card:any) => {

  // ライド＋メインを対象
const deckCards = [
  ...mainDeck,
  ...gDeck,
  ...(rideG3 ? [rideG3] : []),
  ...(rideG2 ? [rideG2] : []),
  ...(rideG1 ? [rideG1] : []),
  ...(rideG0 ? [rideG0] : []),
  ...(rideGenerator ? [rideGenerator] : [])
];
  const sameCount = deckCards.filter(
    c => c.card_name === card.card_name
  ).length;

  // 禁止
  if (banCardNames.includes(card.card_name)) {
    return { ok:false, message:"禁止カードです" };
  }

  // 1枚制限
  if (limit1CardNames.includes(card.card_name) && sameCount >= 1) {
    return { ok:false, message:"1枚制限カードです" };
  }

  // 2枚制限
  if (limit2CardNames.includes(card.card_name) && sameCount >= 2) {
    return { ok:false, message:"2枚制限カードです" };
  }

  // 3枚制限
  if (limit3CardNames.includes(card.card_name) && sameCount >= 3) {
    return { ok:false, message:"3枚制限カードです" };
  }

  // 選抜制限
  for (const limit of selectionLimitNames) {

    if (
      limit.card1 === card.card_name &&
      deckCards.some(c=>c.card_name===limit.card2)
    ) {
      return { ok:false, message:"選抜制限カードです" };
    }

    if (
      limit.card2 === card.card_name &&
      deckCards.some(c=>c.card_name===limit.card1)
    ) {
      return { ok:false, message:"選抜制限カードです" };
    }

  }

  return { ok:true };

};

const addToMainDeck = (card:any) => {

const result = checkDeckLimit(card);

if (!result.ok) {
  alert(result.message);
  return;
}

const sameCards=
mainDeck.filter(
(c)=>
c.card_name===
card.card_name
);

if(sameCards.length>=4){
return;
}

setMainDeck([
...mainDeck,
card
]);

};

const moveTemporaryCard = (card: any, direction: -1 | 1) => {
  const currentIndex = displayMainDeckGrouped.findIndex(
    (item: any) =>
      item.card.isTemporaryCard &&
      item.card.temporaryCardId === card.temporaryCardId
  );

  const targetIndex = currentIndex + direction;

  if (
    currentIndex < 0 ||
    targetIndex < 0 ||
    targetIndex >= displayMainDeckGrouped.length
  ) {
    return;
  }

  const reordered = [...displayMainDeckGrouped];
  [reordered[currentIndex], reordered[targetIndex]] = [
    reordered[targetIndex],
    reordered[currentIndex],
  ];

  const orderMap = new Map(
    reordered.map((item: any, index: number) => [
      `${item.card.card_name}_${item.card.card_no}`,
      index,
    ])
  );

  setMainDeck((prev: any[]) =>
    prev.map((item: any) => ({
      ...item,
      displayOrder:
        orderMap.get(`${item.card_name}_${item.card_no}`) ?? 999999,
    }))
  );
};

const getDeckCount=(card:any)=>{
return mainDeck.filter(
(c)=>
c.card_no===card.card_no
).length;
};

const addToGDeck = (card: any) => {

  const result = checkDeckLimit(card);

if (!result.ok) {
  alert(result.message);
  return;
}

  const sameCards =
    gDeck.filter(
      (c) =>
        c.card_name ===
        card.card_name
    );
  if (
    sameCards.length >= 4
  ) {
    return;
  }
  setGDeck([
    ...gDeck,
    card
  ]);
};

const addToFinisherDeck = (card:any)=>{

if(finisherDeck.length >= 16){
return;
}

const count =
finisherDeck.filter(
(c:any)=>c.card_name===card.card_name
).length;

if(count>=2){
return;
}

setFinisherDeck([
...finisherDeck,
card
]);

};

const removeFromFinisherDeck=(cardNo:string)=>{
const index=finisherDeck.findIndex(card=>card.card_no===cardNo);
if(index===-1)return;
const newDeck=[...finisherDeck];
newDeck.splice(index,1);
setFinisherDeck(newDeck);
};

const removeFromMainDeck=(
cardNo:string
)=>{
  const index =
    mainDeck.findIndex(
      (c) =>
        c.card_no===cardNo
    );
  if (index === -1) {
    return;
  }
  const newDeck =
    [...mainDeck];

  newDeck.splice(
    index,
    1
  );
  setMainDeck(newDeck);
};

const removeFromGDeck = (
  cardNo: string
) => {
  const index =
    gDeck.findIndex(
      (c) =>
        c.card_no === cardNo
    );

  if (index === -1) {
    return;
  }

  const newDeck = [...gDeck];

  newDeck.splice(
    index,
    1
  );

  setGDeck(newDeck);
};

const getGDeckCount = (card:any) => {return gDeck.filter((c)=>c.card_no===card.card_no).length;};
const getFinisherDeckCount=(card:any)=>{return finisherDeck.filter((c)=>c.card_no===card.card_no).length;};
const [productCodeSearch, setProductCodeSearch] = useState("");
const [productNameSearch, setProductNameSearch] = useState("");
const [selectedHomeProduct,setSelectedHomeProduct] = useState<any>(null);
const [homeSearch,setHomeSearch] = useState("");
const [cardSearch,setCardSearch] = useState("");
const [showSearchDetail, setShowSearchDetail] = useState(false);
const [searchFields, setSearchFields] = useState<string[]>([
  "all"
]);
const [homeRarity,setHomeRarity] = useState("");
const [searchNation, setSearchNation] = useState("");
const [nationList, setNationList] = useState<string[]>([]);
const [productNation, setProductNation] = useState("");
const [searchCardType,setSearchCardType]=useState("");
const [homeView, setHomeView] = useState("products");
const [selectedHomeCard, setSelectedHomeCard] = useState<any>(null);
// カード一覧から詳細へ移動する前のスクロール位置を保存
const cardListScrollPosition = useRef<number | null>(null);
const [homeDetailFrom, setHomeDetailFrom] = useState<"cards" | "favorite" | "wanted">("cards");
const [ownedCount, setOwnedCount] = useState(0);
const [shortageCount, setShortageCount] = useState(0);
const [collectionData, setCollectionData] = useState<any>(null);
const [memo, setMemo] = useState("");
const [showShopPrices, setShowShopPrices] = useState(false);
const [shopPrices, setShopPrices] = useState<Record<number, string>>({});
const [favorite, setFavorite] = useState(false);
const collectionSaveQueue = useRef<Record<number, Promise<void>>>({});
const [wanted, setWanted] = useState(false);
const [favoriteCards, setFavoriteCards] = useState<any[]>([]);
const [wantedCards, setWantedCards] = useState<any[]>([]);
const [pressTimer, setPressTimer] =useState<NodeJS.Timeout | null>(null);
const [copied, setCopied] = useState(false);
const [cardType, setCardType] = useState("");
const [nation, setNation] = useState("");
const [race, setRace] = useState("");
const [grade, setGrade] = useState("");
const [power, setPower] = useState("");
const [critical, setCritical] = useState("");
const [shield, setShield] = useState("");
const [skillIcon, setSkillIcon] = useState("");
const [cardText, setCardText] = useState("");
const [flavorText, setFlavorText] = useState("");
const [triggerType, setTriggerType] = useState("");
const [illustrator, setIllustrator] = useState("");
const [allNormalRarities,setAllNormalRarities]=useState<string[]>([]);
const [allParallelRarities,setAllParallelRarities]=useState<string[]>([]);
const [zoomCard,setZoomCard] =useState<any>(null);
const [showDeckModal, setShowDeckModal] = useState(false);
const [showLimitModal,setShowLimitModal]=useState(false);
const [deckImagesLoaded, setDeckImagesLoaded] = useState(false);
const [newPassword,setNewPassword] =useState("");
const [previousTab, setPreviousTab] =useState("");
const [confirmPassword,setConfirmPassword] =useState("");
const [showDeckButton, setShowDeckButton] = useState(false);
const [homeCardType, setHomeCardType] = useState("");
const [homeGrade, setHomeGrade] = useState("");
const [homeTrigger, setHomeTrigger] = useState("");
const [isSearchResult, setIsSearchResult] = useState(false);
const [importResults, setImportResults] =useState<Record<number,{insert: number;update: number;skip: number;}>>({});
const [storageResults, setStorageResults] = useState<Record<number,{saved:number;skip:number;failed:number;total:number;}>>({});
const [showStorageStatus, setShowStorageStatus] = useState<Record<number, boolean>>({});
const [storageLoading, setStorageLoading] = useState(false);
const [storageMessage, setStorageMessage] = useState("");
const [storageProgress, setStorageProgress] = useState({
  total: 0,
  current: 0,
  currentCard: "",
});
const [imageMode, setImageMode] = useState<"storage" | "url">("storage");
useEffect(() => {
  const saved = localStorage.getItem("imageMode");

  if (saved === "storage" || saved === "url") {
    setImageMode(saved);
  }
}, []);

useEffect(() => {
  localStorage.setItem("imageMode", imageMode);
}, [imageMode]);
const [boardInfo, setBoardInfo] = useState("-");

useEffect(() => {
  const el = document.getElementById("game-board");
  if (!el) return;

  const r = el.getBoundingClientRect();

  setBoardInfo(
    `${Math.round(r.width)} / left:${Math.round(r.left)} / right:${Math.round(r.right)}`
  );
}, [onePlayerMode]);
useEffect(() => {
  let cancelled = false;

  const loadSpecialParallelIds = async () => {
    const allCards = await loadAllCardsCache();
    const ids = getSpecialParallelCardIds(allCards);

    if (!cancelled) {
      setSpecialParallelCardIds(ids);
    }
  };

  loadSpecialParallelIds();

  return () => {
    cancelled = true;
  };
}, []);
const APP_TITLE = "VGカード検索 ";
const FloatingBackButton = ({ onClick }: { onClick: () => void }) => (
  <button
    onClick={onClick}
    className="fixed bottom-5 left-5 z-50 md:hidden
               w-12 h-12 rounded-full
               flex items-center justify-center"
    style={{
      background: "rgba(80, 80, 80, 0.60)",
      border: "1px solid rgba(255,255,255,0.18)",
      boxShadow: "0 2px 10px rgba(0,0,0,0.18)",
    }}
  >
    <FiArrowLeft
      size={18}
      color="#fff"
      strokeWidth={2.4}
    />
  </button>
);

const getCardImage = (card: any) => {

  if (!card) {
    return "";
  }

  // URL方式
  if (imageMode === "url") {
    return card.image_url || "";
  }

  // Storage方式
  if (card.storage_image_url) {
  return `${process.env.NEXT_PUBLIC_R2_PUBLIC_URL}/${card.storage_image_url}`;
}

  // Storage画像がまだ無い場合は公式URL
  return card.image_url || "";

};

  const editProduct = (product: any) => {
  setEditingProductId(product.id);
  setProductCode(product.product_code || "");
  setProductName(product.product_name || "");
  setNormalRarity(product.normal_rarity || "");
  setParallelRarity(product.parallel_rarity || "");
  setOfficialUrl(product.official_url || "");
};
const resetProductForm = () => {
  setEditingProductId(null);
  setProductCode("");
  setProductName("");
  setNormalRarity("");
  setParallelRarity("");
  setOfficialUrl("");
};

const autoImportCards = async (product: any) => {

  if (!product.official_url) {
    alert("公式URLが登録されていません");
    return;
  }

const apiUrl =`/api/card-import?url=${encodeURIComponent(product.official_url)}&productId=${product.id}`;

const result =await fetch(apiUrl);

const data =await result.json();

setImportResults((prev) => ({
  ...prev,
  [product.id]: {
    insert: data.insertCount,
    update: data.updateCount,
    skip: data.skipCount,
  },
}));
await deleteCardsCache(product.id);
await deleteAllCardsCache();

await loadCards(String(product.id));
};

const saveImagesToStorage = async (product: any) => {
  if (!product.official_url) {
    alert("公式URLが登録されていません");
    return;
  }
if (process.env.NODE_ENV === "production") {

  if (process.env.NODE_ENV === "production") {

  const ok = confirm(
`${product.product_code} の画像をCloudflare R2へ保存します。

この処理には数分かかる場合があります。

開始しますか？`
  );

  if (!ok) return;

}

}

let timer: ReturnType<typeof setInterval> | undefined;

if (process.env.NODE_ENV === "production") {

  setStorageLoading(true);

  timer = setInterval(async () => {

    const response = await fetch(
      `/api/progress?productId=${product.id}`
    );

    const progress = await response.json();

    setStorageProgress(progress);

    if (progress.finished && timer) {

      clearInterval(timer);

    }

  }, 500);

}

setStorageMessage(
  "Cloudflare R2へ画像を保存しています..."
);
try {
const result = await fetch(`/api/storage-import?productId=${product.id}&productCode=${encodeURIComponent(product.product_code)}`);

const data = await result.json();

console.log(data);

setStorageResults((prev) => ({
  ...prev,
  [product.id]: {
    saved: data.saved,
    skip: data.skip,
    failed: data.failed,
    total: data.total,
  },
}));
await loadCards(product.id);

if (process.env.NODE_ENV === "production") {

  alert(
`${product.product_code}

Cloudflare R2への保存が完了しました。

対象：${data.total}枚
保存：${data.saved}枚
失敗：${data.failed}枚`
  );

}

} finally {

  if (process.env.NODE_ENV === "production") {

  setStorageLoading(false);

}

  setStorageProgress({
    total: 0,
    current: 0,
    currentCard: "",
  });

}

};

const deleteStorageImages = async (product: any) => {

  const ok = confirm(
    `${product.product_code} のStorage画像を削除しますか？`
  );

  if (!ok) return;

  const response = await fetch(
    `/api/storage-delete?productId=${product.id}`
  );

  const data = await response.json();

  if (!data.success) {
    alert("削除に失敗しました");
    console.log(data);
    return;
  }

  alert(`${data.deleted}枚削除しました`);

  await loadCards(product.id);
  loadProducts();

};


const deleteProduct = async (id: number) => {
  const ok = confirm("この商品と登録されているカード・コレクション情報を削除しますか？");

  if (!ok) return;

  const { data: cards, error: cardsLoadError } = await supabase
    .from("cards")
    .select("id")
    .eq("product_id", id);

  if (cardsLoadError) {
    console.log(cardsLoadError);
    alert("カード取得失敗");
    return;
  }

  const cardIds = (cards || []).map((card) => card.id);

  if (cardIds.length > 0) {
    const { error: collectionError } = await supabase
      .from("card_collection")
      .delete()
      .in("card_id", cardIds);

    if (collectionError) {
      console.log(collectionError);
      alert("コレクション情報削除失敗");
      return;
    }
  }

  const { error: cardsError } = await supabase
    .from("cards")
    .delete()
    .eq("product_id", id);

  if (cardsError) {
    console.log(cardsError);
    alert("カード削除失敗");
    return;
  }

  const { error: productError } = await supabase
    .from("products")
    .delete()
    .eq("id", id);

  if (productError) {
    console.log(productError);
    alert("商品削除失敗");
    return;
  }

  alert("削除成功");

  await deleteAllCardsCache();

  loadProducts();
};

const moveProductUp = async (product: any) => {
  const currentIndex =
  products.findIndex(
    (p) => p.id === product.id
  );

const target =
  products[currentIndex - 1];

  if (!target) return;

  await supabase
    .from("products")
    .update({ sort_order: target.sort_order })
    .eq("id", product.id);

  await supabase
    .from("products")
    .update({ sort_order: product.sort_order })
    .eq("id", target.id);

  loadProducts();
};

const moveProductDown = async (product: any) => {
  const currentIndex =
  products.findIndex(
    (p) => p.id === product.id
  );

const target =
  products[currentIndex + 1];

if (!target) return;

  if (!target) return;

  await supabase
    .from("products")
    .update({ sort_order: target.sort_order })
    .eq("id", product.id);

  await supabase
    .from("products")
    .update({ sort_order: product.sort_order })
    .eq("id", target.id);

  loadProducts();
};
const saveProduct = async () => {
  let error;
    if (editingProductId) {
  const result = await supabase
    .from("products")
    .update({
     product_code: productCode,
     product_name: productName,
     normal_rarity: normalRarity,
     parallel_rarity: parallelRarity,
     official_url: officialUrl,
   })
    .eq("id", editingProductId);

  error = result.error;
} else {
  const result = await supabase
    .from("products")
.insert([
{
  product_code: productCode,
  product_name: productName,
  normal_rarity: normalRarity,
  parallel_rarity: parallelRarity,
  official_url: officialUrl,
  sort_order:
    Math.min(...products.map(p => p.sort_order), 0) - 1,
}
]);

  error = result.error;
}

    if (error) {
      console.log(error);
      alert("保存失敗");
      return;
    }

setEditingProductId(null);

setProductCode("");
setProductName("");
setNormalRarity("");
setParallelRarity("");
setOfficialUrl("");

loadProducts();
  };

const saveCard = async () => {
    if (!selectedProductId) {
  alert("商品を選択してください");
  return;
}
const selectedProduct =
  products.find(
    (p) => p.id === Number(selectedProductId)
  );

if (!selectedProduct) {

  alert("商品が見つかりません");

  return;

}
  let finalImageUrl = imageUrl;
  let storageImageUrl = "";
  if (imageFile) {

  const formData = new FormData();

  formData.append("file", imageFile);

  formData.append(
    "productCode",
    selectedProduct.product_code
  );

  formData.append(
    "cardNo",
    cardNo
  );

  const response = await fetch(
    "/api/r2-upload",
    {
      method: "POST",
      body: formData,
    }
  );

  const result =
    await response.json();

  if (!result.success) {

    console.log(result);

    alert("画像アップロード失敗");

    return;

  }

  finalImageUrl =
    `${process.env.NEXT_PUBLIC_R2_PUBLIC_URL}/${result.path}`;
storageImageUrl = result.path;
}

  let error;

  if (editingId) {

    const result = await supabase
      .from("cards")
      .update({
       product_id: Number(selectedProductId),
       card_no: cardNo,
       card_name: cardName,
       rarity: rarity,
       image_url: finalImageUrl,
       storage_image_url: storageImageUrl,
       card_type: cardType,
       nation: nation,
       race: race,
       grade: Number(grade) || null,
       power: Number(power) || null,
       critical: Number(critical) || null,
       shield: Number(shield) || null,
       skill_icon: skillIcon,
       card_text: cardText,
       flavor_text: flavorText,
       trigger_type: triggerType,
       illustrator: illustrator,
})
      .eq("id", editingId);

    error = result.error;
  } else {
    const result = await supabase
      .from("cards")
      .insert([
  {
  product_id: Number(selectedProductId),
  card_no: cardNo,
  card_name: cardName,
  rarity: rarity,
  image_url: finalImageUrl,
  storage_image_url: storageImageUrl,
  sort_order: cards.length,
  card_type: cardType,
  nation: nation,
  race: race,
  grade: Number(grade) || null,
  power: Number(power) || null,
  critical: Number(critical) || null,
  shield: Number(shield) || null,
  skill_icon: skillIcon,
  card_text: cardText,
  flavor_text: flavorText,
  trigger_type: triggerType,
  illustrator: illustrator,
},
]);

    error = result.error;
  }

  if (error) {
    console.log(error);
    alert("カード保存失敗");
    return;
  }

  setCardNo("");
  setCardName("");
  setRarity("");
  setImageUrl("");
  setEditingId(null);
  setImageFile(null);
  setCardType("");
  setNation("");
  setRace("");
  setGrade("");
  setPower("");
  setCritical("");
  setShield("");
  setSkillIcon("");
  setCardText("");
  setFlavorText("");
  setTriggerType("");
  setIllustrator("");

await deleteCardsCache(Number(selectedProductId));
await deleteAllCardsCache();

await loadCards(selectedProductId);
};
  
const loadProducts = async () => {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("sort_order");

  if (error) {
    console.log(error);
    return;
  }

  setProducts(data || []);

  let from = 0;
const size = 1000;

const result: Record<number, {
  saved: number;
  skip: number;
  failed: number;
  total: number;
}> = {};

while (true) {

  const { data: storageCards, error: storageError } = await supabase
    .from("cards")
    .select("product_id,storage_image_url")
    .range(from, from + size - 1);

  if (storageError) {

    console.log(storageError);
    break;

  }

  if (!storageCards || storageCards.length === 0) {

    break;

  }

  for (const card of storageCards) {

    if (!result[card.product_id]) {

result[card.product_id] = {
  saved: 0,
  skip: 0,
  failed: 0,
  total: 0,
};

    }

    result[card.product_id].total++;

    if (card.storage_image_url) {

      result[card.product_id].saved++;

    }

  }

  if (storageCards.length < size) {

    break;

  }

  from += size;

}

setStorageResults(result);

  const normalList=[
    ...new Set(
      (data||[])
      .flatMap(p=>
        (p.normal_rarity||"")
        .split(",")
        .map((r:string)=>r.trim())
      )
      .filter(Boolean)
    )
  ];

  const parallelList=[
    ...new Set(
      (data||[])
      .flatMap(p=>
        (p.parallel_rarity||"")
        .split(",")
        .map((r:string)=>r.trim())
      )
      .filter(Boolean)
    )
  ];

  setAllNormalRarities(normalList);
  setAllParallelRarities(parallelList);
};

const loadAllCardsCache = async () => {

const cache = await getAllCardsCache();

if (cache && cache.length === 0) {
  await deleteAllCardsCache();
}

if (cache && cache.length > 0) {

  const { count, error: countError } = await supabase
    .from("cards")
    .select("id", { count: "exact", head: true });

  if (countError) {
    console.log(countError);
    return cache;
  }

if (
  count === cache.length &&
  cache.every(
    (card: any) =>
      card.products?.product_code &&
      card.card_text !== undefined
  )
) {
  return cache;
}
}

const { data, error } = await supabase
  .from("cards")
  .select(`
id,
card_no,
card_name,
card_text,
image_url,
    nation,
    grade,
    rarity,
    card_type,
    trigger_type,
    sort_order,
products (
  product_code,
  sort_order
)
  `)
  .order("sort_order", {
    referencedTable: "products",
  })
  .order("sort_order");

  if (error) {

    console.log(error);

    return [];

  }

await saveAllCardsCache(data || []);

return data || [];

};

const getSpecialParallelCardIds = (cards: any[]) => {
  const groups = new Map<string, any[]>();

  for (const card of cards) {
    const name = card.card_name?.trim();
    if (!name || !card.products?.product_code) continue;
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name)!.push(card);
  }

  const parallelIds = new Set<number>();

  for (const group of groups.values()) {
    const prCards = group.filter(card => /^PR-/i.test(card.products.product_code));
    const normalCards = group.filter(card => !/^PR-/i.test(card.products.product_code));

    const prProductGroups = new Map<string, any[]>();

    for (const card of prCards) {
      const code = card.products.product_code;
      if (!prProductGroups.has(code)) prProductGroups.set(code, []);
      prProductGroups.get(code)!.push(card);
    }

    // 優先順位1：PR商品内の同名カードを通常判定
    // カード番号が最大のカードをパラレル扱いにする
    let hasExactlyTwoPrCards = false;

    for (const prGroup of prProductGroups.values()) {
      if (prGroup.length < 2) continue;

      if (prGroup.length === 2) {
        hasExactlyTwoPrCards = true;
      }

      const sorted = [...prGroup].sort((a, b) =>
        a.card_no.localeCompare(b.card_no, undefined, {
          numeric: true,
          sensitivity: "base",
        })
      );

      for (const card of sorted.slice(1)) {
        parallelIds.add(card.id);
      }
    }

    // 優先順位2：PR商品内に同名カードがちょうど2枚ある場合、
    // 商品間の判定を行わず、PR商品内の通常判定を維持する
    if (hasExactlyTwoPrCards) continue;

    // 優先順位3：通常商品との重複を発売順で判定
    if (normalCards.length > 0 && prCards.length > 0) {
      for (const card of prCards) {
        const hasNewerNormalProduct = normalCards.some(
          normal =>
            Number(normal.products.sort_order) <
            Number(card.products.sort_order)
        );

        const hasOlderNormalProduct = normalCards.some(
          normal =>
            Number(normal.products.sort_order) >
            Number(card.products.sort_order)
        );

        if (hasNewerNormalProduct) {
          // 新しい通常商品に同名カードがあれば、
          // 商品間の判定ではパラレル扱いにしない
          parallelIds.delete(card.id);
        } else if (hasOlderNormalProduct) {
          // 古い通常商品に同名カードがあれば、
          // PR側をパラレル扱いにする
          parallelIds.add(card.id);
        }
      }
    }
  }

  return parallelIds;
};


const filterDeckCards = (
  cards: any[],
  nation: string,
  cardType: string,
  grade: string,
  rarity: string,
  parallel: string,
  keyword: string,
  include: boolean,
  trigger: string,
  mode: string
) => {

const specialParallelIds = getSpecialParallelCardIds(cards);
  let result = [...cards];

  if (include) {
    result = result.filter(
      card => card.nation === nation || card.nation === "-"
    );
  } else {
    result = result.filter(
      card => card.nation === nation
    );
  }

  if (keyword) {
    const word = keyword.toLowerCase();

    result = result.filter(card =>
      card.card_name.toLowerCase().includes(word) ||
      card.card_no.toLowerCase().includes(word)
    );
  }

  if (cardType) {
    result = result.filter(
      card => card.card_type === cardType
    );
  }

if (!cardType) {

  if (mode === "main" || mode === "ride") {
    result = result.filter(card =>
      card.card_type !== "必殺技" &&
      card.card_type !== "Gユニット" &&
      card.card_type !== "その他" &&
      card.card_type !== "ライドデッキクレスト"
    );
  }

  if (mode === "gdeck") {
    result = result.filter(
      card => card.card_type === "Gユニット"
    );
  }

  if (mode === "finisher") {
    result = result.filter(
      card => card.card_type === "必殺技"
    );
  }

}

  if (grade) {
    result = result.filter(
      card => card.grade === Number(grade)
    );
  }

  if (rarity) {
    result = result.filter(
      card => card.rarity === rarity
    );
  }

  if (trigger) {
    result = result.filter(
      card => card.trigger_type === trigger
    );
  }

if (parallel === "normal") {
  result = result.filter(
    card =>
      allNormalRarities.includes(card.rarity) &&
      !specialParallelIds.has(card.id)
  );
}

if (parallel === "parallel") {
  result = result.filter(
    card =>
      allParallelRarities.includes(card.rarity) ||
      specialParallelIds.has(card.id)
  );
}

  result.sort((a, b) => {

    if (a.products.sort_order !== b.products.sort_order) {
      return a.products.sort_order - b.products.sort_order;
    }

    return a.sort_order - b.sort_order;

  });

  return result;

};

const loadCards = async (productId?: string) => {
  if (productId) {
  const cache = await getCardsCache(Number(productId));

  if (cache) {
    setCards(cache);
  }
}
  let query = supabase
    .from("cards")
    .select(`
  *,
  card_collection (*),
  products (*)
`)
    .order("sort_order");

  if (productId) {
    query = query.eq("product_id", Number(productId));
  }

  const { data, error } = await query;

  if (error) {
    console.log(error);
    return;
  }

if (productId && data) {
  await saveCardsCache(Number(productId), data);
}

  setCards(data || []);
};

const searchProductsByCard = async () => {

  // キーワードが空なら常に全商品表示
  if (!cardSearch.trim()) {
    loadProducts();
    return;
  }

  // 商品一覧画面のみで使用
  if (homeView !== "products") {
    return;
  }

  const keyword = cardSearch.trim();

  const { data: cardData, error } = await supabase
    .from("cards")
    .select("product_id")
    .or(
      `card_name.ilike.%${keyword}%,card_no.ilike.%${keyword}%,card_type.ilike.%${keyword}%,nation.ilike.%${keyword}%,race.ilike.%${keyword}%,card_text.ilike.%${keyword}%`
    );

  if (error) {
    console.log(error);
    return;
  }

  const productIds = [
    ...new Set(
      (cardData || []).map(
        (card: any) => card.product_id
      )
    )
  ];

  if (productIds.length === 0) {
    setProducts([]);
    return;
  }

  const { data: productsData } = await supabase
    .from("products")
    .select("*")
    .in("id", productIds)
    .order("sort_order");

  setProducts(productsData || []);
};

const searchCards = async () => {

const requestId = ++homeSearchRequestId.current;
setCards([]);

const keyword = cardSearch.trim();
let query = supabase
  .from("cards")
  .select(`
    *,
    card_collection (*),
    products (*)
  `, { count: "exact" });

if (searchNation) {
  query = query.eq("nation", searchNation);
}

if (keyword) {
  const searchConditions =
    searchFields.includes("all")
      ? [
          `card_name.ilike.%${keyword}%`,
          `card_text.ilike.%${keyword}%`,
          `card_no.ilike.%${keyword}%`,
          `race.ilike.%${keyword}%`,
          `illustrator.ilike.%${keyword}%`,
        ]
      : searchFields.map((field) =>
          `${field}.ilike.%${keyword}%`
        );

  query = query.or(searchConditions.join(","));
}

if (homeCardType) {
    query = query.eq("card_type", homeCardType);
}

if (homeGrade) {
  query = query.eq("grade", Number(homeGrade));
}

if (homeRarity) {
  query = query.eq("rarity", homeRarity);
}

if (homeTrigger) {
  query = query.eq("trigger_type", homeTrigger);
}

const { data, error, count } =
  await query
    .order("sort_order", {
      foreignTable: "products",
      ascending: true,
    })
    .order("sort_order", {
      ascending: true,
    })
    .range(0, 5000);

if (requestId !== homeSearchRequestId.current) return;

  if (error) {
    console.log(error);
    return;
  }

  const sortedCards = [...(data || [])].sort((a: any, b: any) => {
    

  // 商品順（数字が小さい＝新しい）
  const product = (a.products?.sort_order ?? 999999) - (b.products?.sort_order ?? 999999);

  if (product !== 0) {
    return product;
  }

  // 同じ商品の中はカード順
  return (a.sort_order ?? 999999) - (b.sort_order ?? 999999);

});

  setCards(sortedCards);

  setSelectedHomeProduct({
  product_code: "検索結果",
  product_name: keyword || "絞り込み検索"
});
  setIsSearchResult(true);
  setHomeView("cards");

};

const loadTemporaryCards = async () => {
  const { data, error } = await supabase
    .from("temporary_cards")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    console.error(error);
    alert("仮カードの取得に失敗しました");
    return;
  }

  setTemporaryCards(data || []);
};

const deleteTemporaryCard = async (id: number) => {
  if (!confirm("この仮カードを削除しますか？")) return;

  const card = temporaryCards.find((item) => item.id === id);
  if (!card) return;

  const response = await fetch("/api/r2-upload", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ path: card.storage_image_url }),
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    console.error(result);
    alert("R2画像の削除に失敗しました");
    return;
  }

  const { error } = await supabase
    .from("temporary_cards")
    .delete()
    .eq("id", id);

  if (error) {
    console.error(error);
    alert("画像は削除しましたが、DBレコードの削除に失敗しました");
    return;
  }

  await loadTemporaryCards();
};

const deleteAllTemporaryCards = async () => {
  if (temporaryCards.length === 0) {
    alert("削除する仮カードがありません");
    return;
  }

  if (!confirm(`登録済みの仮カード${temporaryCards.length}枚をすべて削除しますか？`)) return;

  for (const card of temporaryCards) {
    const response = await fetch("/api/r2-upload", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: card.storage_image_url }),
    });

const responseText = await response.text();
let result: any = {};

try {
  result = responseText ? JSON.parse(responseText) : {};
} catch {
  console.error("R2削除APIの応答がJSONではありません:", responseText);
}

if (!response.ok || !result.success) {
  console.error("R2削除失敗:", {
    status: response.status,
    responseText,
    result,
    cardId: card.id,
    path: card.storage_image_url,
  });

  alert(`R2画像の削除に失敗しました。\nカードID: ${card.id}\nHTTPステータス: ${response.status}\n詳細はF12のConsoleを確認してください。`);

  await loadTemporaryCards();
  return;
}
  }

  const { error } = await supabase
    .from("temporary_cards")
    .delete()
    .gte("id", 0);

  if (error) {
    console.error(error);
    alert("R2画像は削除しましたが、DBレコードの削除に失敗しました");
    await loadTemporaryCards();
    return;
  }

  await loadTemporaryCards();
  alert("すべての仮カードを削除しました");
};

const saveTemporaryCard = async () => {
  if (temporaryImageFiles.length === 0) {
    alert("画像を選択してください");
    return;
  }

  setSavingTemporaryCard(true);

  let successCount = 0;
  let errorCount = 0;

  try {
    for (const file of temporaryImageFiles) {
      try {
const formData = new FormData();
formData.append("file", file);
formData.append("productCode", "TEMP");
formData.append("cardNo", `TEMP-${crypto.randomUUID()}`);
        const response = await fetch("/api/r2-upload", {
          method: "POST",
          body: formData,
        });

        const result = await response.json();

        if (!response.ok || !result.success || !result.path) {
          console.error("画像アップロード失敗:", file.name, result);
          errorCount++;
          continue;
        }

        const imageUrl = `${process.env.NEXT_PUBLIC_R2_PUBLIC_URL}/${result.path}`;

        const { error } = await supabase
          .from("temporary_cards")
          .insert({
            image_url: imageUrl,
            storage_image_url: result.path,
          });

        if (error) {
          console.error("仮カード登録失敗:", file.name, error);
          errorCount++;
          continue;
        }

        successCount++;
      } catch (error) {
        console.error("仮カード登録エラー:", file.name, error);
        errorCount++;
      }
    }

    setTemporaryImageFiles([]);
    setTemporaryImagePreviews([]);
    await loadTemporaryCards();

    alert(`登録成功：${successCount}枚\n登録失敗：${errorCount}枚`);
  } finally {
    setSavingTemporaryCard(false);
  }
};


const searchLimitCards = async () => {

  const keyword = limitSearch.trim();

  if (!keyword) {
    setLimitCards([]);
    return;
  }

  const { data, error } = await supabase
    .from("cards")
    .select("*")
    .or(
      `card_name.ilike.%${keyword}%,card_no.ilike.%${keyword}%`
    )
    .order("card_no");

  if (error) {
    console.log(error);
    return;
  }

  setLimitCards(data || []);

};

const saveLimitCard = async (cardId: number, limitType: string) => {

const { data: exists } = await supabase
  .from("limit_cards")
  .select("id")
  .eq("card_id", cardId)
  .maybeSingle();

if (exists) {
  alert("既に登録されています");
  return;
}

const { error } = await supabase
  .from("limit_cards")
  .insert({
    card_id: cardId,
    limit_type: limitType
  });

  if (error) {
    console.log(error);
    alert("保存失敗");
    return;
  }
await loadBanCards();

alert("登録しました");

};

const loadBanCards = async () => {

  const { data, error } = await supabase
    .from("limit_cards")
    .select(`
      *,
      cards(*)
    `);

  if (error) {
    console.log(error);
    return;
  }

  const list = data || [];

  setBanCards(list.filter(x => x.limit_type === "ban"));
  setLimit1Cards(list.filter(x => x.limit_type === "limit1"));
  setLimit2Cards(list.filter(x => x.limit_type === "limit2"));
  setLimit3Cards(list.filter(x => x.limit_type === "limit3"));

 setBanCardNames(
  list.filter(x=>x.limit_type==="ban").map(x=>x.cards.card_name)
);

setLimit1CardNames(
  list.filter(x=>x.limit_type==="limit1").map(x=>x.cards.card_name)
);

setLimit2CardNames(
  list.filter(x=>x.limit_type==="limit2").map(x=>x.cards.card_name)
);

setLimit3CardNames(
  list.filter(x=>x.limit_type==="limit3").map(x=>x.cards.card_name)
);

};

const loadSelectionLimits = async () => {

  const { data, error } = await supabase
    .from("selection_limits")
    .select(`
      *,
      card1:cards!selection_limits_card1_id_fkey(*),
      card2:cards!selection_limits_card2_id_fkey(*)
    `);

  if (error) {
    console.log(error);
    return;
  }

  setSelectionLimits(data || []);

  setSelectionLimitNames(
  (data || []).map(x=>({
    card1:x.card1.card_name,
    card2:x.card2.card_name
  }))
);

};

const deleteLimitCard = async (id: number) => {

  const ok = confirm("この制限カードを削除しますか？");

  if (!ok) return;

  const { error } = await supabase
    .from("limit_cards")
    .delete()
    .eq("id", id);

  if (error) {
    console.log(error);
    alert("削除失敗");
    return;
  }

  await loadBanCards();

};

const saveSelectionLimit = async () => {

  if (!selectionCard1 || !selectionCard2) {
    alert("カードを2枚選択してください");
    return;
  }

if (selectionCard1.id === selectionCard2.id) {
  alert("同じカードは選択できません");
  return;
}

const { data: exists } = await supabase
  .from("selection_limits")
  .select("id")
  .or(
    `and(card1_id.eq.${selectionCard1.id},card2_id.eq.${selectionCard2.id}),and(card1_id.eq.${selectionCard2.id},card2_id.eq.${selectionCard1.id})`
  )
  .maybeSingle();

if (exists) {
  alert("既に登録されています");
  return;
}

const { error } = await supabase
  .from("selection_limits")
  .insert({
    card1_id: selectionCard1.id,
    card2_id: selectionCard2.id
  });

  if (error) {
    console.log(error);
    alert("登録失敗");
    return;
  }

await loadSelectionLimits();

setSelectionCard1(null);
setSelectionCard2(null);
setSelectedLimitCard(null);

alert("登録しました");

};

const deleteSelectionLimit = async (id: number) => {

  const ok = confirm("この選抜制限を削除しますか？");

  if (!ok) return;

  const { error } = await supabase
    .from("selection_limits")
    .delete()
    .eq("id", id);

  if (error) {
    console.log(error);
    alert("削除失敗");
    return;
  }

  await loadSelectionLimits();

};

const resequenceCards = async () => {

  const { data, error } = await supabase
    .from("cards")
    .select("id, card_no, sort_order")
    .eq(
      "product_id",
      Number(selectedProductId)
    )
    .order("sort_order");

  if (error || !data) {
    return;
  }

  for (let i = 0; i < data.length; i++) {


    await supabase
      .from("cards")
      .update({
        sort_order: i,
      })
      .eq("id", data[i].id);
  }
};

const loadCollection = async (
  cardId: number
) => {
  if (!user?.id) return;

  const { data, error } = await supabase
    .from("card_collection")
    .select("*")
    .eq("card_id", cardId)
    .eq("user_id", user.id)
    .order("id", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    console.log("お気に入り情報の取得エラー:", error);
    return;
  }

  setCollectionData(data);

  if (!data) {
    setOwnedCount(0);
    setShortageCount(0);
    setFavorite(false);
    setWanted(false);
    setMemo("");
    setShopPrices({});
    return;
  }

  setOwnedCount(data.owned_count || 0);
  setShortageCount(data.shortage_count || 0);
  setFavorite(data.favorite || false);
  setWanted(data.wanted || false);
  setMemo(data.memo || "");
  setShopPrices(data.shop_prices || {});
};
const loadFavoriteCards = async () => {
  if (!user?.id) return;

  const { data, error } = await supabase
    .from("card_collection")
    .select(`
      *,
      cards (*)
    `)
    .eq("user_id", user.id)
    .eq("favorite", true)
    .order("created_at", { ascending: false });

  if (error) {
    console.log(error);
    return;
  }

  // 同じカードが複数登録されていても、一覧には1枚だけ表示
  const uniqueCards = Array.from(
    new Map(
      (data || []).map((item) => [item.card_id, item])
    ).values()
  );

  setFavoriteCards(uniqueCards);
};
const loadWantedCards = async () => {
  const { data, error } = await supabase
    .from("card_collection")
    .select(`
      *,
      cards (*)
    `)
    .eq("wanted", true);

  if (error) {
    console.log(error);
    return;
  }

  setWantedCards(data || []);
};

const loadDecks = async () => {

  const { data, error } = await supabase
    .from("decks")
    .select("*")
 .order(
  "updated_at",
  { ascending: false }
);

  if (error) {
    console.log(
      "DECK LOAD ERROR",
      error
    );
    return;
  }

  console.log(
    "DECKS",
    data
  );

  setDecks(data || []);

const imageMap: any = {};

for (const deck of data || []) {

  if (!deck.ride_g3) {
    continue;
  }

  const {
    data: card
  } = await supabase
    .from("cards")
    .select("image_url")
    .eq(
      "id",
      deck.ride_g3
    )
    .single();

  if (card) {

    imageMap[deck.id] =getCardImage(card);

  }

}

setDeckRideG3Images(
  imageMap
);
};



const saveBattleHistory = async () => {
  if (!battleDeckName.trim()) {
    alert("使用デッキ名を入力してください");
    return;
  }

  const { data: { user }, error: userError } = await supabase.auth.getUser();

  if (userError || !user) {
    alert("ログイン状態を確認してください");
    return;
  }

  const battleData = {
    played_at: new Date(battlePlayedAt).toISOString(),
    deck_id: battleDeckId || null,
    deck_name: battleDeckName.trim(),
    opponent_deck: battleOpponentDeck.trim(),
    result: battleResult,
    turn_order: battleTurnOrder,
    memo: battleMemo.trim(),
    format: battleFormat
  };

  let error;

  if (editingBattleHistoryId) {
    const result = await supabase
      .from("battle_history")
      .update(battleData)
      .eq("id", editingBattleHistoryId)
      .eq("user_id", user.id);

    error = result.error;
  } else {
    const result = await supabase
      .from("battle_history")
      .insert({
        user_id: user.id,
        ...battleData
      });

    error = result.error;
  }

  if (error) {
    console.error("対戦履歴保存エラー", error);
    alert("対戦履歴の保存に失敗しました: " + error.message);
    return;
  }

  alert(editingBattleHistoryId ? "対戦履歴を更新しました" : "対戦履歴を保存しました");

  await loadBattleHistory();

  setShowBattleHistoryForm(false);
  setEditingBattleHistoryId(null);
  setBattlePlayedAt(new Date().toISOString().slice(0, 16));
  setBattleDeckId("");
  setBattleDeckName("");
  setBattleOpponentDeck("");
  setBattleResult("win");
  setBattleTurnOrder("first");
  setBattleMemo("");
  setBattleFormat("standard");
};


const loadBattleHistory = async () => {
  const { data: { user }, error: userError } = await supabase.auth.getUser();

  if (userError || !user) {
    console.error("ユーザー取得エラー", userError);
    return;
  }

  const { data, error } = await supabase
    .from("battle_history")
    .select("*")
    .eq("user_id", user.id)
    .order("played_at", { ascending: false });

  if (error) {
    console.error("対戦履歴取得エラー", error);
    return;
  }

  setBattleHistory(data || []);
};

const loadPendingUsers = async () => {

  const response = await fetch("/api/pending-users");

  if (!response.ok) {
    return;
  }

  const data = await response.json();

  console.log("pendingUsers取得", data);

  setPendingUsers(data);

};

const loadNations = async () => {
  

  const { data, error } =
    await supabase
  .from("cards")
  .select("nation")
  .range(0, 5000);

  if (error) {
    console.log(
      "NATION LOAD ERROR",
      error
    );
    return;
  }

  const nations =
    [...new Set(

      (data || [])
        .map(
          (card) => card.nation
        )
        .filter(Boolean)

    )]
    .sort();

  console.log(
  "RAW NATION DATA",
  data
);

console.log(
  "NATIONS",
  nations
);

setNationList(
  nations
);

};

const loadAllRarities = async () => {
const { data, error } = await supabase
  .from("products")
  .select("normal_rarity, parallel_rarity");
if(error){console.log(error);return;}
const priority = ["RRR","RR","R","C"];

const all = [
  ...new Set(
    (data ?? [])
      .flatMap(product => [
        ...(product.normal_rarity?.split(",") ?? []),
        ...(product.parallel_rarity?.split(",") ?? [])
      ])
      .map(r => r.trim())
      .filter(Boolean)
  )
];

const list = [
  ...priority.filter(r => all.includes(r)),
  ...all.filter(r => !priority.includes(r)).sort()
];
setRarityList(list);
};

const loadAllNations = async () => {

const data = await loadAllCardsCache();

const fixedNations = [
  "ドラゴンエンパイア",
  "ダークステイツ",
  "ブラントゲート",
  "ケテルサンクチュアリ",
  "ストイケイア",
  "リリカルモナステリオ",
  "刀剣乱舞",
  "モンスターストライク",
  "SHAMAN KING",
  "終末のワルキューレ",
  "BanG Dream!",
  "ぶいすぽっ！",
  "コロコロ",
  "バディファイト",
  "イナズマイレブン",
];

const loadedNations = [
  ...new Set(
    (data ?? [])
      .map((card) => card.nation || "-")
  ),
];

const list = [
  ...fixedNations.filter((nation) =>
    loadedNations.includes(nation)
  ),
  ...loadedNations.filter(
    (nation) =>
      !fixedNations.includes(nation) &&
      nation !== "-"
  ),
  ...(loadedNations.includes("-") ? ["-"] : []),
];

setNationList(list);

};

const getNationCardsCache = async (
  nation: string,
  includeNationless: boolean
) => {
  const cache = await loadAllCardsCache();

  if (!cache || cache.length === 0) {
    return null;
  }

  const nations = includeNationless
    ? [nation, "-"]
    : [nation];

  const result = cache.filter(
    (card: any) => nations.includes(card.nation)
  );

  if (
    result.length > 0 &&
    result.every((card: any) => card.products?.product_code)
  ) {
    return result;
  }

  return null;
};

const loadCardsByNation = async (
  nation: string,
  includeNationless: boolean
) => {

  const cachedCards = await getNationCardsCache(
    nation,
    includeNationless
  );

  if (cachedCards) {
    return cachedCards;
  }

  const { data, error } = await supabase
    .from("cards")
    .select(`
id,
card_no,
card_name,
card_text,
image_url,
nation,
grade,
rarity,
card_type,
trigger_type,
sort_order,
products (
  product_code,
  sort_order
)
    `)
    .in(
      "nation",
      includeNationless ? [nation, "-"] : [nation]
    )
    .order("sort_order", {
      referencedTable: "products",
    })
    .order("sort_order");

if (error) {
  console.log("NATION CARDS LOAD ERROR", error);
  return [];
}

const result = data || [];

if (result.length > 0) {
  const allCache = (await getAllCardsCache()) ?? [];

 const resultById = new Map(
  result.map((card: any) => [card.id, card])
);

const updatedCache = [
  ...allCache.filter(
    (card: any) => !resultById.has(card.id)
  ),
  ...result,
];

await saveAllCardsCache(updatedCache);
}

return result;
};

const loadNationCards = async (
  nation: string,
  cardType?: string,
  grade?: string,
  rarity?: string,
  parallel?: string,
  keyword?: string,
  include?: boolean,
  trigger?: string
) => {

const type = cardType ?? searchCardType;
const g =
  deckMode === "ride"
    ? rideSelectMode === "g3" ? "3"
    : rideSelectMode === "g2" ? "2"
    : rideSelectMode === "g1" ? "1"
    : rideSelectMode === "g0" ? "0"
    : grade ?? searchGrade
    : grade ?? searchGrade;
const r = rarity ?? searchRarity;
const p = parallel ?? searchParallel;
const k = keyword ?? cardSearch;
const i = include ?? includeNationless;
const t = trigger ?? searchTrigger;

const cards = await loadCardsByNation(nation, i);

const data = filterDeckCards(
  cards,
  nation,
  type,
  g,
  r,
  p,
  k,
  i,
  t,
  deckMode
);
setTimeout(() => {
  setDeckSearchCards(data);
}, 0);

return;

};

const resetDeckFilters = () => {
setSearchCardType("");
setSearchGrade("");
setSearchRarity("");
setSearchTrigger("");
setSearchParallel("");

loadNationCards(deckNation,"","","","");
};

const saveDeck = async () => {
  if (!deckName.trim()) {
    return;
  }
if (mainDeck.length !== 50) {
  alert(
    `メインデッキが50枚ではありません (${mainDeck.length}/50)`
  );
}
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) {
    console.log(
      "USER NOT FOUND"
    );
    return;
  }
  if (selectedDeck) {
  const { data, error } =
    await supabase
      .from("decks")
      .update({
  deck_name: deckName,
  nation: deckNation,
  updated_at: new Date().toISOString(),

ride_g3: rideG3?.isTemporaryCard ? null : rideG3?.id ?? null,
ride_g2: rideG2?.isTemporaryCard ? null : rideG2?.id ?? null,
ride_g1: rideG1?.isTemporaryCard ? null : rideG1?.id ?? null,
ride_g0: rideG0?.isTemporaryCard ? null : rideG0?.id ?? null,
ride_generator: rideGenerator?.isTemporaryCard ? null : rideGenerator?.id ?? null,
ride_g3_temporary_id: rideG3?.isTemporaryCard ? rideG3.temporaryCardId : null,
ride_g2_temporary_id: rideG2?.isTemporaryCard ? rideG2.temporaryCardId : null,
ride_g1_temporary_id: rideG1?.isTemporaryCard ? rideG1.temporaryCardId : null,
ride_g0_temporary_id: rideG0?.isTemporaryCard ? rideG0.temporaryCardId : null,
ride_generator_temporary_id: rideGenerator?.isTemporaryCard ? rideGenerator.temporaryCardId : null,

      main_deck: mainDeck,
      g_deck: gDeck,
      finisher_deck: finisherDeck,
})
      .eq(
        "id",
        selectedDeck.id
      )
      .select();

  console.log(
    "UPDATE RESULT",
    data,
    error
  );

  if (error) {
    console.log(
      "DECK UPDATE ERROR",
      error
    );
    return;
  }
} else {

  const { error } =
    await supabase
      .from("decks")
      .insert([
{
      user_id: user.id,

      deck_name: deckName,
      nation: deckNation,

ride_g3: rideG3?.isTemporaryCard ? null : rideG3?.id ?? null,
ride_g2: rideG2?.isTemporaryCard ? null : rideG2?.id ?? null,
ride_g1: rideG1?.isTemporaryCard ? null : rideG1?.id ?? null,
ride_g0: rideG0?.isTemporaryCard ? null : rideG0?.id ?? null,
ride_generator: rideGenerator?.isTemporaryCard ? null : rideGenerator?.id ?? null,
ride_g3_temporary_id: rideG3?.isTemporaryCard ? rideG3.temporaryCardId : null,
ride_g2_temporary_id: rideG2?.isTemporaryCard ? rideG2.temporaryCardId : null,
ride_g1_temporary_id: rideG1?.isTemporaryCard ? rideG1.temporaryCardId : null,
ride_g0_temporary_id: rideG0?.isTemporaryCard ? rideG0.temporaryCardId : null,
ride_generator_temporary_id: rideGenerator?.isTemporaryCard ? rideGenerator.temporaryCardId : null,

     main_deck: mainDeck,
     g_deck: gDeck,
     finisher_deck: finisherDeck
}
])

  if (error) {
    console.log(
      "DECK SAVE ERROR",
      error
    );
    return;
  }

}

  console.log(
    "DECK SAVED"
  );

  setDeckName("");

  setDeckName("");

await loadDecks();

setRideG3(null);
setRideG2(null);
setRideG1(null);
setRideG0(null);
setRideGenerator(null);

setMainDeck([]);
setGDeck([]);
setFinisherDeck([]);

setSelectedDeck(null);
setDeckNation("");

setDeckView("list");

  setDeckView("list");

};

const createDecklogTransfer = async (deck: any) => {


const rideIds = [
  deck.ride_g3,
  deck.ride_g2,
  deck.ride_g1,
  deck.ride_g0,
  deck.ride_generator,
].filter(Boolean);

  const rideCards = [];

  for (const id of rideIds) {
    const card = await loadCardById(id);

    if (card) {
      rideCards.push({
        cardNo: card.card_no,
        count: 1,
      });
    }
  }

  const mainCards = Object.values(
    (deck.main_deck || []).reduce((acc: any, card: any) => {
      if (!acc[card.card_no]) {
        acc[card.card_no] = {
          cardNo: card.card_no,
          count: 0,
        };
      }

      acc[card.card_no].count++;

      return acc;
    }, {})
  );


  const gDeckCards = [];

  for (const item of (deck.g_deck || [])) {
    const cardId = typeof item === "object" ? item.id : item;
    const count = typeof item === "object" ? (item.count || 1) : 1;
    const card = await loadCardById(cardId);

    if (card) {
      gDeckCards.push({
        cardNo: card.card_no,
        count,
      });
    }
  }


  const finisherCards = [];

  for (const item of (deck.finisher_deck || [])) {
    const cardId = typeof item === "object" ? item.id : item;
    const count = typeof item === "object" ? (item.count || 1) : 1;
    const card = await loadCardById(cardId);

    if (card) {
      finisherCards.push({
        cardNo: card.card_no,
        count,
      });
    }
  }

  const deckData = {
    deckName: deck.deck_name,
    nation: deck.nation,
    ride: rideCards,
    main: mainCards,
    gDeck: gDeckCards,
    finisherDeck: finisherCards,
  };



  console.log("DECKLOG TRANSFER DATA", deckData);

  const { data, error } = await supabase
    .from("decklog_transfer")
    .insert({
      deck_data: deckData,
    })
    .select("id")
    .single();

  if (error) {
    console.log("DECKLOG TRANSFER ERROR", error);
    alert("DECK LOG用データの作成に失敗しました");
    return;
  }

  console.log("DECKLOG TRANSFER ID", data.id);

console.log("DECKLOG TRANSFER ID", data.id);

const decklogUrl = `https://decklog.bushiroad.com/create?c=1&id=${data.id}`;
setDecklogResult({ id: data.id, url: decklogUrl });
};

const deleteDeck = async (
  deckId: number
) => {

  const ok = confirm(
    "このデッキを削除しますか？"
  );

  if (!ok) {
    return;
  }

  const {
  data,
  error
} = await supabase
  .from("decks")
  .delete()
  .eq("id", deckId)
  .select();

console.log(
  "DELETE DATA",
  data
);

console.log(
  "DELETE ERROR",
  error
);

console.log(
  "DELETE RESULT",
  error
);

if (error) {
  console.log(error);
  alert("削除失敗");
  return;
}

 alert("削除しました");

await loadDecks();

};

const copyDeck = async (
  deck: any
) => {

  const { error } =
    await supabase
      .from("decks")
      .insert({

        user_id:deck.user_id,

        deck_name: `${deck.deck_name}(コピー)`,

        nation:deck.nation,

        ride_g3:deck.ride_g3,

        ride_g2:deck.ride_g2,

        ride_g1:deck.ride_g1,

        ride_g0:deck.ride_g0,

        ride_generator:deck.ride_generator,

        main_deck:deck.main_deck,

        g_deck:deck.g_deck,

        finisher_deck: deck.finisher_deck  

      });

  if (error) {

    console.log(error);

    alert("コピー失敗");

    return;

  }

  alert("コピーしました");

  loadDecks();

};

const searchDeckCards = async () => {

  if (!cardSearch.trim()) {
    return;
  }

  const keyword = cardSearch.trim();

 let query = supabase
  .from("cards")
  .select(`
    *,
    products (
      sort_order
    )
  `)
  .eq("nation", deckNation)
  .or(`card_name.ilike.%${keyword}%,card_no.ilike.%${keyword}%`);
  if(searchCardType){query=query.eq("card_type",searchCardType);}

if (deckMode === "ride") {

  if (rideSelectMode === "g3") {
    query = query.eq("grade", 3);
  }

  if (rideSelectMode === "g2") {
    query = query.eq("grade", 2);
  }

  if (rideSelectMode === "g1") {
    query = query.eq("grade", 1);
  }

  if (rideSelectMode === "g0") {
    query = query.eq("grade", 0);
  }

}

if (deckMode === "gdeck") {
  query = query.eq(
    "card_type",
    "Gユニット"
  );
}

if(deckMode==="finisher"){
query=query.eq("card_type","必殺技");
}

if(searchParallel==="normal"){
  query=query.in(
    "rarity",
    allNormalRarities
  );
}

if(searchParallel==="parallel"){
  query=query.in(
    "rarity",
    allParallelRarities
  );
}

if (rideSelectMode === "generator") {

  const { data, error } =
    await supabase
      .from("cards")
      .select("*")
      .eq(
        "card_type",
        "ライドデッキクレスト"
      )
      .order("sort_order");

  if (error) {
    console.log(error);
    return;
  }

  setDeckSearchCards(data || []);
  return;
}

const cards = await loadAllCardsCache();

let data = filterDeckCards(
  cards,
  deckNation,
  searchCardType,
  "",
  "",
  searchParallel,
  keyword,
  false,
  "",
  deckMode
);
if (deckMode === "ride") {

  if (rideSelectMode === "g3") {
    data = data.filter(card => card.grade === 3);
  }

  if (rideSelectMode === "g2") {
    data = data.filter(card => card.grade === 2);
  }

  if (rideSelectMode === "g1") {
    data = data.filter(card => card.grade === 1);
  }

  if (rideSelectMode === "g0") {
    data = data.filter(card => card.grade === 0);
  }

}

if (deckMode === "gdeck") {
  data = data.filter(card => card.card_type === "Gユニット");
}

if (deckMode === "finisher") {
  data = data.filter(card => card.card_type === "必殺技");
}

  console.log(
  "MODE",
  rideSelectMode
);

console.log(
  "NATION",
  deckNation
);

console.log(
  "RESULT",
  data
);

if (data) {
 data.sort((a: any, b: any) => {

  const productA = a.products?.sort_order ?? 999999;
  const productB = b.products?.sort_order ?? 999999;

  if (productA !== productB) {
    return productA - productB;
  }

  return (a.sort_order ?? 0) - (b.sort_order ?? 0);

});

}
setDeckSearchCards(data);

};


const saveCollection = async (
  cardId: number,
  updates: any
) => {
  if (!user?.id) return;

  // 同じカードへの保存処理を順番に実行する
  const previousSave =
    collectionSaveQueue.current[cardId] ?? Promise.resolve();

  const currentSave = previousSave.then(async () => {
    const { data, error } = await supabase
      .from("card_collection")
      .select("id")
      .eq("card_id", cardId)
      .eq("user_id", user.id)
      .limit(1)
      .maybeSingle();

    if (error) {
      console.log("コレクション取得エラー:", error);
      return;
    }

    if (data) {
      // 既存データがあれば該当する行をすべて更新
      const { error: updateError } = await supabase
        .from("card_collection")
        .update(updates)
        .eq("card_id", cardId)
        .eq("user_id", user.id);

      if (updateError) {
        console.log("コレクション更新エラー:", updateError);
        return;
      }
    } else {
      // データがない場合のみ新規登録
      const { error: insertError } = await supabase
        .from("card_collection")
        .insert({
          card_id: cardId,
          user_id: user.id,
          ...updates,
        });

      if (insertError) {
        console.log("コレクション登録エラー:", insertError);
        return;
      }
    }

    await loadCollection(cardId);
  });

  collectionSaveQueue.current[cardId] = currentSave;

  try {
    await currentSave;
  } finally {
    if (collectionSaveQueue.current[cardId] === currentSave) {
      delete collectionSaveQueue.current[cardId];
    }
  }
};

const deleteCard = async (id: number) => {

  if (confirmCardDelete) {
    const ok = confirm("このカードを削除しますか？");
    if (!ok) return;
  }

  const { error } = await supabase
    .from("cards")
    .delete()
    .eq("id", id);

  if (error) {
    console.log(error);
    alert("削除失敗");
    return;
  }

if (confirmCardDelete) {
  alert("削除成功");
}

  await resequenceCards();

await deleteCardsCache(Number(selectedProductId));
await deleteAllCardsCache();

loadCards(selectedProductId);
};

const moveCard = async (
  currentId: number,
  targetId: number,
  currentOrder: number,
  targetOrder: number
) => {
  await supabase
    .from("cards")
    .update({ sort_order: targetOrder })
    .eq("id", currentId);

  await supabase
    .from("cards")
    .update({ sort_order: currentOrder })
    .eq("id", targetId);

await deleteCardsCache(Number(selectedProductId));
await deleteAllCardsCache();

await loadCards(selectedProductId);
};


const saveDeckImage = async () => {
  setSavingDeckImage(true);

  // 保存中の表示を先に描画する
  await new Promise((resolve) => setTimeout(resolve, 50));

  try {
    const blob = await generateDeckImage({
      deckName,
      rideDeck: [
        rideG3,
        rideG2,
        rideG1,
        rideG0,
        rideGenerator,
      ].filter(Boolean),
      mainDeck: displayMainDeckGrouped,
      gDeck: gDeckGrouped,
      finisherDeck: finisherDeckGrouped,
    });

    const dataUrl = URL.createObjectURL(blob);

    if (isIOS) {
      setPreviewImage(dataUrl);
    } else {
      const link = document.createElement("a");
      link.download = `${deckName || "デッキ"}.png`;
      link.href = dataUrl;
      link.click();

      URL.revokeObjectURL(dataUrl);
    }
  } catch (error) {
    console.error(error);
    alert("デッキ画像の保存に失敗しました");
  } finally {
    setSavingDeckImage(false);
  }
};


const signUp = async () => {

  console.log("registrationApproval =", registrationApproval);

  const {
    data,
    error
  } = await supabase.auth.signUp({

    email: loginEmail,
    password: loginPassword,

  });

  if (error) {

    alert(error.message);
    return;

  }

  if (data.user) {

    await supabase
  .from("profiles")
  .insert([

    {
      id: data.user.id,
      email: data.user.email,
      role: "user",
      status: registrationApproval
        ? "pending"
        : "approved",
    },

  ]);

  }

  alert("登録申請を受け付けました");

};
const logout = async () => {

  await supabase.auth.signOut();

  setUser(null);

  alert("ログアウトしました");

};

const changePassword = async () => {

  if (!newPassword) {
    alert("新しいパスワードを入力してください");
    return;
  }

  if (newPassword !== confirmPassword) {
    alert("確認用パスワードが一致しません");
    return;
  }

  const { error } =
    await supabase.auth.updateUser({
      password: newPassword,
    });

  if (error) {
    alert(error.message);
    return;
  }

  alert("パスワードを変更しました");

  setNewPassword("");
  setConfirmPassword("");

};

const signIn = async () => {

   alert("signIn開始");

  const { error } =
    await supabase.auth.signInWithPassword({

      email: loginEmail,
      password: loginPassword,

    });

  if (error) {
    alert(error.message);
    return;
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  setUser(user);

  const { data: profile } = await supabase
  .from("profiles")
  .select("status")
  .eq("id", user?.id)
  .single();

if (profile?.status === "pending") {

  await supabase.auth.signOut();

  setUser(null);

  alert("このアカウントは管理者の承認待ちです。");

  return;

}

  alert("ログイン成功");

};

const saveRegistrationSetting = async () => {
  const { data, error } = await supabase
  .from("settings")
  .update({
    registration_approval: registrationApproval,
  })
  .eq("id", 1)
  .select();

  if (error) {
    alert("保存失敗");
    console.log(error);
    return;
  }

  alert("登録受付設定を保存しました");

};

const approveUser = async (userId: string) => {

  const response = await fetch("/api/approve-user", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      userId,
    }),
  });

  if (!response.ok) {
    alert("承認に失敗しました");
    return;
  }

  alert("承認しました");

  loadPendingUsers();

};

useEffect(() => {

  const getUser = async () => {

    const {
      data: { user },
    } = await supabase.auth.getUser();

    setUser(user);

    const { data: setting } = await supabase
  .from("settings")
  .select("registration_approval")
  .eq("id", 1)
  .single();

if (setting) {
  setRegistrationApproval(setting.registration_approval);
}

    if (!user) return;

const { data } = await supabase
  .from("profiles")
  .select("role, show_collection_counts, show_card_names")
  .eq("id", user.id)
  .single();

setRole(data?.role || "");
setShowCollectionCounts(data?.show_collection_counts ?? true);
setShowCardNames(data?.show_card_names ?? true);
setRole(data?.role || "");

  };

getUser();

loadProducts();
loadAllRarities();
loadAllNations();
searchProductsByCard();
loadDecks();
loadPendingUsers();
loadBanCards();
loadSelectionLimits();
}, []);
// カード詳細からカード一覧に戻ったときにスクロール位置を復元
useEffect(() => {
  if (
    homeView !== "cards" ||
    cardListScrollPosition.current === null
  ) {
    return;
  }

  const savedPosition = cardListScrollPosition.current;

  requestAnimationFrame(() => {
    window.scrollTo({
      top: savedPosition,
      behavior: "instant",
    });

    cardListScrollPosition.current = null;
  });
}, [homeView]);

useEffect(() => {

const handleBack = () => {

 if (homeView === "detail") {

  if (previousTab === "favorite") {

  setActiveTab("favorite");
  setHomeView("products");
  setSelectedHomeCard(null);

  } else if (previousTab === "wanted") {

  setActiveTab("wanted");
  setHomeView("products");
  setSelectedHomeCard(null);

  } else {

    setHomeView("cards");
    setSelectedHomeCard(null);

  }

} else if (homeView === "cards") {

  if (isSearchResult) {

    setCards([]);
    setSelectedHomeProduct(null);
    setIsSearchResult(false);
    setHomeView("products");

  } else {

    setHomeView("products");
    setSelectedHomeProduct(null);

  }

}

};

  window.addEventListener(
    "popstate",
    handleBack
  );

  return () => {

    window.removeEventListener(
      "popstate",
      handleBack
    );

  };

}, [homeView, previousTab]);

useEffect(() => {

  const handleScroll = () => {

    const searchResult =
      document.getElementById(
        "search-result"
      );

    if (!searchResult) return;

    const rect =
      searchResult.getBoundingClientRect();

    setShowDeckButton(
      rect.top < window.innerHeight
    );

  };

  window.addEventListener(
    "scroll",
    handleScroll
  );

  handleScroll();

  return () => {

    window.removeEventListener(
      "scroll",
      handleScroll
    );

  };

}, []);

useEffect(() => {

  if (!user) {

    const protectedTabs = [
      "favorite",
      "wanted",
      "deck",
      "mypage",
      "manage",
    ];

    if (protectedTabs.includes(activeTab)) {
      setActiveTab("home");
    }

    return;
  }

  if (activeTab === "manage" && role !== "admin") {
    setActiveTab("home");
  }

}, [activeTab, user, role]);

useEffect(() => {
  if (user && activeTab === "battleHistory") {
    loadBattleHistory();
  }
}, [user, activeTab]);

useEffect(() => {

  setSearchCardType("");
  setSearchGrade("");
  setSearchRarity("");
  setSearchTrigger("");
  setSearchParallel("");

  loadNationCards(
    deckNation,
    "",
    "",
    "",
    "",
    "",
    includeNationless,
    ""
  );

}, [deckMode]);


const shopCardName =
  selectedHomeCard?.card_name || "";

const encodedCardName =
  encodeURIComponent(shopCardName);

const copyCardName = () => {

  navigator.clipboard.writeText(
    selectedHomeCard?.card_name || ""
  );

  setCopied(true);

  setTimeout(() => {
    setCopied(false);
  }, 1000);

};

const displayDeckSearchCards = hideSameCard
  ? (() => {
      // 通常カードとアイコンカードを別々に管理
      const normalCards = new Map<string, any>();
      const iconCards = new Map<string, any>();

      deckSearchCards.forEach((card: any) => {
        const isIconCard =
          (card.card_text ?? "").includes("アイコン");

        // アイコンカードはアイコンカード内だけで同名判定
        const targetMap = isIconCard ? iconCards : normalCards;

        const key = card.card_name;
        const current = targetMap.get(key);

        if (!current) {
          targetMap.set(key, card);
          return;
        }

        const currentOrder =
          current.products?.sort_order ?? -1;

        const newOrder =
          card.products?.sort_order ?? -1;

        if (newOrder > currentOrder) {
          targetMap.set(key, card);
        }
      });

      // 両グループの採用カードだけ表示
      const visibleIds = new Set([
        ...Array.from(normalCards.values()).map(card => card.id),
        ...Array.from(iconCards.values()).map(card => card.id),
      ]);

      return deckSearchCards.filter((card: any) =>
        visibleIds.has(card.id)
      );
    })()
  : deckSearchCards;

const displayTemporaryCards = temporaryCards.map((card) => ({
  ...card,
  id: `temporary-${card.id}`,
  temporaryCardId: card.id,
  card_no: `TEMP-${card.id}`,
  card_name: `仮カード ${card.id}`,
  isTemporaryCard: true,
}));

return (
  <main className="overflow-x-visible">
{storageLoading && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">

    <div className="bg-white rounded-lg shadow-lg p-6 w-[420px]">

      <div className="text-xl font-bold text-center">
        Cloudflare R2へ保存中
      </div>

      <div className="mt-4 text-center">
        {storageMessage}
      </div>

      <div className="mt-6 w-full h-3 bg-gray-200 rounded-full overflow-hidden">
        <div
          className="h-3 bg-blue-500 transition-all duration-300"
          style={{
            width:
              storageProgress.total === 0
                ? "0%"
                : `${storageProgress.current / storageProgress.total * 100}%`,
          }}
        />
      </div>

      <div className="mt-3 text-center font-bold">
        {storageProgress.current} / {storageProgress.total}
      </div>

      <div className="mt-2 text-center text-sm text-gray-600 break-all">
        {storageProgress.currentCard}
      </div>

      <div className="mt-4 text-center text-sm text-gray-500">
        このまま画面を閉じないでください。
      </div>

    </div>

  </div>
)}
<div className="w-[100vw] min-w-[100vw] overflow-x-visible">

<div className="bg-slate-900 text-white">
  <div
className="hidden md:block text-center py-3 text-2xl md:text-3xl font-bold cursor-pointer"
onClick={()=>{
window.location.reload();
}}
>
{APP_TITLE}
</div>
  {!user && (

  <div className="bg-gray-200 p-4 flex flex-col gap-2">

    <input
      type="email"
      placeholder="メールアドレス"
      value={loginEmail}
      onChange={(e) =>
        setLoginEmail(e.target.value)
      }
      className="border p-2 bg-white text-black"
    />

    <input
      type="password"
      placeholder="パスワード"
      value={loginPassword}
      onChange={(e) =>
        setLoginPassword(e.target.value)
      }
      className="border p-2 bg-white text-black"
    />

    <button
      onClick={signUp}
      className="border px-4 py-2 bg-white text-black"
    >
      新規登録
    </button>

   <button
  type="button"
  onClick={signIn}
  className="border px-4 py-2 bg-white text-black"
>
  ログイン
</button>

</div>
)}

{/*
{user && (

  <div className="bg-gray-200 p-4 flex flex-col md:flex-row gap-4 items-center">

    <div className="text-black text-center md:text-left break-all">
      ログイン中：
      {user.email}
    </div>

    <button
      onClick={logout}
      className="border px-4 py-2 bg-red-500 text-white w-full md:w-auto"
    >
      ログアウト
    </button>

  </div>

)}
*/}

{user && (
<div className="bg-slate-800 p-2">

<div className="hidden md:flex flex-wrap gap-2">

<button 　
onClick={() => { setActiveTab("home"); 
setHomeView("products");
setSelectedHomeProduct(null);
setSelectedHomeCard(null); }} 
className="bg-white text-black py-2 px-6 border hover:bg-gray-200" > 

カード一覧 
</button> 

<button 
onClick={() => { 
setActiveTab("favorite");
 setHomeView("products"); 
setSelectedHomeProduct(null);
 setSelectedHomeCard(null); 
loadFavoriteCards(); }} 
className="bg-white text-black py-2 px-6 border hover:bg-gray-200" > 

お気に入り 
</button>

<button
onClick={() => {
setActiveTab("tools");
setHomeView("products");
setSelectedHomeProduct(null);
setSelectedHomeCard(null);
}}
className="bg-white text-black py-2 px-6 border hover:bg-gray-200">

その他・ツール
</button>

<button
onClick={() => {
setActiveTab("deck");
setDeckView("list");
setHomeView("products");
setSelectedHomeProduct(null);
setSelectedHomeCard(null);
}}
className="bg-white text-black py-2 px-6 border hover:bg-gray-200">



デッキ
</button>

<button
onClick={() => {
window.open(
"https://cf-vanguard.com/cardlist/",
"_blank"
);
}}
className="bg-white text-black py-2 px-6 border hover:bg-gray-200">


公式
</button>

<button
onClick={() => {
setActiveTab("mypage");
setHomeView("products");
setSelectedHomeProduct(null);
setSelectedHomeCard(null);
}}
className="bg-white text-black py-2 px-6 border hover:bg-gray-200"
>
マイページ
</button>

{role === "admin" && (

<div className="relative">

<button
onClick={() => setShowManageMenu(!showManageMenu)}
className="bg-white text-black py-2 px-6 border hover:bg-gray-200"
>
管理 ▼
</button>

{showManageMenu && (
<div className="absolute right-0 mt-1 w-36 bg-white border shadow-lg z-50 text-black">

<button
className="w-full text-left px-4 py-2 hover:bg-gray-100"
onClick={()=>{
  setManageView("manage1");
  setActiveTab("manage");
  setShowManageMenu(false);
}}
>
管理1
</button>

<button
className="w-full text-left px-4 py-2 hover:bg-gray-100"
onClick={()=>{
  setManageView("manage2");
  setActiveTab("manage");
  setShowManageMenu(false);
}}
>
管理2
</button>

</div>
)}



</div>

)}
</div>


<div className="md:hidden">

  {/* 上段：公式・タイトル・管理 */}
  <div className="grid grid-cols-[1fr_2fr_1fr] items-center gap-2 mb-2">

    <button
      onClick={() => {
        window.open(
          "https://cf-vanguard.com/cardlist/",
          "_blank"
        );
      }}
      className="bg-white text-black py-2 px-1 text-sm whitespace-nowrap border hover:bg-gray-200"
    >
      公式
    </button>

<div
  className="text-white text-center font-bold text-lg whitespace-nowrap cursor-pointer"
  onClick={() => {
    setActiveTab("home");
    setHomeView("products");
    setSelectedHomeProduct(null);
    setSelectedHomeCard(null);
  }}
>
  VGカード検索
</div>

    {role === "admin" ? (
      <div className="relative">
        <button
          onClick={() => setShowManageMenu(!showManageMenu)}
          className="bg-white text-black py-2 px-1 text-sm whitespace-nowrap border hover:bg-gray-200 w-full"
        >
          管理 ▼
        </button>

        {showManageMenu && (
          <div className="absolute right-0 mt-1 w-36 bg-white border shadow-lg z-50 text-black">

            <button
              className="w-full text-left px-4 py-2 hover:bg-gray-100"
              onClick={() => {
                setManageView("manage1");
                setActiveTab("manage");
                setShowManageMenu(false);
              }}
            >
              管理1
            </button>

            <button
              className="w-full text-left px-4 py-2 hover:bg-gray-100"
              onClick={() => {
                setManageView("manage2");
                setActiveTab("manage");
                setShowManageMenu(false);
              }}
            >
              管理2
            </button>

          </div>
        )}
      </div>
    ) : (
      <div />
    )}

  </div>

  {/* 下段：メインメニュー */}
  <div className="grid grid-cols-5 gap-1">

    <button
      onClick={() => {
        setActiveTab("home");
        setHomeView("products");
        setSelectedHomeProduct(null);
        setSelectedHomeCard(null);
      }}
      className="bg-white text-black py-3 px-0 text-xs whitespace-nowrap border hover:bg-gray-200"
    >
      カード
    </button>

    <button
      onClick={() => {
        setActiveTab("favorite");
        setHomeView("products");
        setSelectedHomeProduct(null);
        setSelectedHomeCard(null);
        loadFavoriteCards();
      }}
      className="bg-white text-black py-3 px-0 text-xs whitespace-nowrap border hover:bg-gray-200"
    >
      お気に入り
    </button>

    <button
      onClick={() => {
        setActiveTab("tools");
        setHomeView("products");
        setSelectedHomeProduct(null);
        setSelectedHomeCard(null);
      }}
      className="bg-white text-black py-3 px-0 text-xs whitespace-nowrap border hover:bg-gray-200"
    >
      ツール
    </button>

    <button
      onClick={() => {
        setActiveTab("deck");
        setDeckView("list");
        setHomeView("products");
        setSelectedHomeProduct(null);
        setSelectedHomeCard(null);
      }}
      className="bg-white text-black py-3 px-0 text-xs whitespace-nowrap border hover:bg-gray-200"
    >
      デッキ
    </button>

    <button
      onClick={() => {
        setActiveTab("mypage");
        setHomeView("products");
        setSelectedHomeProduct(null);
        setSelectedHomeCard(null);
      }}
      className="bg-white text-black py-3 px-0 text-xs whitespace-nowrap border hover:bg-gray-200"
    >
      マイページ
    </button>

  </div>

</div>
</div>
)}
</div>

<div className="p-1 md:p-6">
  
</div>

<div className="w-full min-w-0 box-border px-4">

{user &&
activeTab === "tools" && (

<div className="p-4">

<div className="flex flex-wrap gap-3">

<button
  onClick={() => setActiveTab("proxy")}
  className="w-[calc((100%-24px)/3)] aspect-[3/4] md:w-[260px] md:h-[180px] md:aspect-auto bg-white text-black border rounded-lg font-bold flex items-center justify-center text-lg"
>
  プロキシメーカー
</button>

<button
  onClick={() => setShowLimitModal(true)}
  className="w-[calc((100%-24px)/3)] aspect-[3/4] md:w-[260px] md:h-[180px] md:aspect-auto bg-white text-black border rounded-lg font-bold flex items-center justify-center text-lg"
>
  制限カード一覧
</button>

<button
  onClick={() => setActiveTab("battleHistory")}
  className="w-[calc((100%-24px)/3)] aspect-[3/4] md:w-[260px] md:h-[180px] md:aspect-auto bg-white text-black border rounded-lg font-bold flex items-center justify-center text-lg"
>
  <span className="flex flex-col items-center text-center leading-tight">
    <span className="whitespace-nowrap">対戦履歴</span>
    <span>確認</span>
  </span>
</button>


</div>

</div>

)}

{user && activeTab === "battleHistory" && (
  <div className="w-full min-w-0 box-border py-4">

<div className="mb-6 flex items-center justify-between gap-3">
  <h2 className="text-2xl font-bold">対戦履歴</h2>

  <button
    onClick={() => {
      setEditingBattleHistoryId(null);
      setShowBattleHistoryForm(true);
    }}
    className="shrink-0 rounded-lg bg-black px-4 py-3 font-bold text-white"
  >
    ＋ 戦歴を追加
  </button>
</div>

{showBattleHistoryForm && (
  <div className="border rounded-lg p-4 mb-6 bg-white text-black">
<h3 className="text-lg font-bold mb-4">
  {editingBattleHistoryId ? "戦歴を編集" : "戦歴を追加"}
</h3>

    <div className="flex flex-col gap-4">
      <label className="flex flex-col gap-1">
        対戦日時
<input
  type="date"
  value={battlePlayedAt.slice(0, 10)}
  onChange={(e) => setBattlePlayedAt(e.target.value)}
  className="border rounded p-2"
/>
      </label>

      <label className="flex flex-col gap-1">
        使用デッキ
        <select
          value={battleDeckId}
          onChange={(e) => {
            const selected = decks.find((deck: any) => String(deck.id) === e.target.value);
            setBattleDeckId(e.target.value);
            setBattleDeckName(selected?.deck_name || "");
          }}
          className="border rounded p-2"
        >
          <option value="">手入力・未選択</option>
          {decks.map((deck: any) => (
            <option key={deck.id} value={String(deck.id)}>
              {deck.deck_name}
            </option>
          ))}
        </select>

        <input
          type="text"
          value={battleDeckName}
          onChange={(e) => {
            setBattleDeckName(e.target.value);
            setBattleDeckId("");
          }}
          placeholder="使用デッキ名を入力"
          className="border rounded p-2"
        />
      </label>

      <label className="flex flex-col gap-1">
        対戦相手のデッキ
        <input
          type="text"
          value={battleOpponentDeck}
          onChange={(e) => setBattleOpponentDeck(e.target.value)}
          placeholder="対戦相手のデッキ名"
          className="border rounded p-2"
        />
      </label>



<label className="flex flex-col gap-2">
  <span className="font-bold text-gray-600">勝敗</span>
  <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
    {[
      { value: "win", label: "勝利" },
      { value: "loss", label: "敗北" },
      { value: "draw", label: "引き分け" }
    ].map((option) => (
      <button
        key={option.value}
        type="button"
        onClick={() => setBattleResult(option.value)}
        className="flex items-center gap-3 text-left text-black"
      >
        <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
          battleResult === option.value
            ? "border-black"
            : "border-gray-300"
        }`}>
          {battleResult === option.value && (
            <span className="h-3 w-3 rounded-full bg-black" />
          )}
        </span>
        <span>{option.label}</span>
      </button>
    ))}
  </div>
</label>



<label className="flex flex-col gap-2">
  <span className="font-bold text-gray-600">先攻・後攻</span>
  <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
    {[
      { value: "first", label: "先攻" },
      { value: "second", label: "後攻" },
      { value: "unknown", label: "不明" }
    ].map((option) => (
      <button
        key={option.value}
        type="button"
        onClick={() => setBattleTurnOrder(option.value)}
        className="flex items-center gap-3 text-left text-black"
      >
        <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
          battleTurnOrder === option.value
            ? "border-black"
            : "border-gray-300"
        }`}>
          {battleTurnOrder === option.value && (
            <span className="h-3 w-3 rounded-full bg-black" />
          )}
        </span>
        <span>{option.label}</span>
      </button>
    ))}
  </div>
</label>



      <label className="flex flex-col gap-1">
        対戦形式
        <select
          value={battleFormat}
          onChange={(e) => setBattleFormat(e.target.value)}
          className="border rounded p-2"
        >
          <option value="standard">スタンダード</option>
          <option value="premium">プレミアム</option>
          <option value="other">その他</option>
        </select>
      </label>

      <label className="flex flex-col gap-1">
        メモ（任意）
        <textarea
          value={battleMemo}
          onChange={(e) => setBattleMemo(e.target.value)}
          placeholder="対戦内容や反省点など"
          className="border rounded p-2"
          rows={3}
        />
      </label>


<div className="flex flex-wrap gap-2">
  <button
    type="button"
    onClick={() => {
      setShowBattleHistoryForm(false);
      setEditingBattleHistoryId(null);
    }}
    className="border rounded-lg px-4 py-2"
  >
    キャンセル
  </button>

  {editingBattleHistoryId && (
    <button
      type="button"
      onClick={async () => {
        if (!window.confirm("この対戦履歴を削除しますか？")) return;

        const { data: { user }, error: userError } = await supabase.auth.getUser();

        if (userError || !user) {
          alert("ログイン状態を確認してください");
          return;
        }

        const { error } = await supabase
          .from("battle_history")
          .delete()
          .eq("id", editingBattleHistoryId)
          .eq("user_id", user.id);

        if (error) {
          console.error("対戦履歴削除エラー", error);
          alert("対戦履歴の削除に失敗しました: " + error.message);
          return;
        }

        alert("対戦履歴を削除しました");
        setShowBattleHistoryForm(false);
        setEditingBattleHistoryId(null);
        await loadBattleHistory();
      }}
      className="rounded-lg bg-red-600 px-4 py-2 text-white"
    >
      削除
    </button>
  )}

  <button
    type="button"
    onClick={saveBattleHistory}
    className="rounded-lg bg-blue-600 px-4 py-2 text-white"
  >
    保存
  </button>
</div>

</div>
</div>
)}

{/* 対戦成績 */}
{(() => {
  const total = battleHistory.length;
  const wins = battleHistory.filter((b: any) => b.result === "win").length;
  const winRate = total > 0 ? Math.round((wins / total) * 100) : 0;

  return (
    <>
<div className="mb-6 flex items-stretch gap-2">
  <div className="grid min-w-0 flex-1 grid-cols-3 gap-2">
    <div className="rounded-lg bg-gray-200 p-3 text-black">
      <p className="text-sm text-gray-500">対戦数</p>
      <p className="mt-1 text-2xl font-bold">{total}</p>
    </div>

    <div className="rounded-lg bg-gray-200 p-3 text-black">
      <p className="text-sm text-gray-500">勝利</p>
      <p className="mt-1 text-2xl font-bold text-green-600">{wins}</p>
    </div>

    <div className="rounded-lg bg-gray-200 p-3 text-black">
      <p className="text-sm text-gray-500">勝率</p>
      <p className="mt-1 text-2xl font-bold">{winRate}%</p>
    </div>
  </div>

  <button
    type="button"
    onClick={() => setShowBattleStatsDetail(true)}
    className="shrink-0 self-center rounded-lg border border-gray-400 bg-white px-3 py-2 text-sm font-bold text-black"
  >
    詳細
  </button>
</div>

{showBattleStatsDetail && (
  <div className="mb-6 rounded-xl border border-gray-300 p-4 text-black">
    <div className="mb-5 flex items-center justify-between gap-2">
      <h3 className="text-lg font-bold">対戦成績の詳細</h3>
      <button
        type="button"
        onClick={() => setShowBattleStatsDetail(false)}
        className="rounded-lg border border-gray-400 px-3 py-2 text-sm"
      >
        閉じる
      </button>
    </div>

    {(() => {
      const getStats = (battles: any[]) => {
        const wins = battles.filter((b) => b.result === "win").length;
        const losses = battles.filter((b) => b.result === "loss").length;
        const decisive = wins + losses;
        return {
          total: battles.length,
          wins,
          rate: decisive > 0 ? Math.round((wins / decisive) * 100) : null
        };
      };

      const firstStats = getStats(
        battleHistory.filter((b: any) => b.turn_order === "first")
      );
      const secondStats = getStats(
        battleHistory.filter((b: any) => b.turn_order === "second")
      );

      const deckNames = [...new Set(
        battleHistory.map((b: any) => b.deck_name)
      )];

      return (
        <>
          <h4 className="mb-3 font-bold">先攻・後攻別の全体勝率</h4>
          <div className="mb-6 grid grid-cols-2 gap-3">
            {[
              { label: "先攻", stats: firstStats },
              { label: "後攻", stats: secondStats }
            ].map(({ label, stats }) => (
              <div key={label} className="rounded-lg bg-gray-100 p-3">
                <p className="text-sm text-gray-500">{label}</p>
                <p className="mt-1 text-2xl font-bold">
                  {stats.rate === null ? "—" : `${stats.rate}%`}
                </p>
                <p className="mt-1 text-sm text-gray-600">
                  {stats.total}戦・{stats.wins}勝
                </p>
              </div>
            ))}
          </div>

          <h4 className="mb-3 font-bold">デッキ別の勝率</h4>
          <div className="flex flex-col gap-4">
            {deckNames.map((deckName) => {
              const deckBattles = battleHistory.filter(
                (b: any) => b.deck_name === deckName
              );
              const overall = getStats(deckBattles);
              const first = getStats(
                deckBattles.filter((b: any) => b.turn_order === "first")
              );
              const second = getStats(
                deckBattles.filter((b: any) => b.turn_order === "second")
              );

              return (
                <div
                  key={deckName}
                  className="rounded-lg border border-gray-300 p-3"
                >
                  <h5 className="mb-3 break-words font-bold">{deckName}</h5>

                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { label: "全体", stats: overall },
                      { label: "先攻", stats: first },
                      { label: "後攻", stats: second }
                    ].map(({ label, stats }) => (
                      <div key={label} className="min-w-0">
                        <p className="text-sm text-gray-500">{label}</p>
                        <p className="mt-1 text-lg font-bold">
                          {stats.rate === null ? "—" : `${stats.rate}%`}
                        </p>
                        <p className="text-xs text-gray-500">
                          {stats.total}戦
                        </p>
                        <p className="text-xs text-gray-500">
                          {stats.wins}勝
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      );
    })()}
  </div>
)}

{battleHistory.length === 0 ? (
        <p className="py-6 text-center text-gray-500">
          対戦履歴はありません。
        </p>
      ) : (
        <div className="flex flex-col">
          {battleHistory.map((battle: any) => (
        <div
  key={battle.id}
  className="my-2 flex min-w-0 items-center gap-3 rounded-lg border border-gray-400 bg-white p-3 text-black sm:p-4"
>
<div className="flex w-[68px] shrink-0 flex-col items-center gap-2">
  <div className="flex h-11 w-full items-center justify-center rounded-lg bg-gray-100 text-sm font-bold">
    {new Date(battle.played_at).toLocaleDateString("ja-JP", {
      month: "2-digit",
      day: "2-digit",
    })}
  </div>
  <span className="text-sm font-medium text-black">
    {battle.turn_order === "first" ? "先攻" : battle.turn_order === "second" ? "後攻" : "不明"}
  </span>
</div>

<div className="min-w-0 flex-1">
  <p className="break-words font-bold">
    {battle.deck_name}
    <span className="block">VS {battle.opponent_deck || "不明"}</span>
  </p>
  {battle.memo && (
    <p className="mt-1 whitespace-pre-wrap break-words text-sm text-gray-500">
      {battle.memo}
    </p>
  )}
</div>
<div className="flex shrink-0 items-center gap-2">
  <div className={`text-sm font-bold sm:text-base ${
    battle.result === "win"
      ? "text-green-600"
      : battle.result === "loss"
      ? "text-red-600"
      : "text-gray-500"
  }`}>
    {battle.result === "win" ? "勝利" : battle.result === "loss" ? "敗北" : "引き分け"}
  </div>

  <button
    type="button"
    aria-label="この戦歴を編集"
    title="戦歴を編集"
    onClick={() => {
      setEditingBattleHistoryId(battle.id);
      setBattlePlayedAt(
        new Date(
          new Date(battle.played_at).getTime() -
          new Date(battle.played_at).getTimezoneOffset() * 60000
        ).toISOString().slice(0, 16)
      );
      setBattleDeckId(battle.deck_id || "");
      setBattleDeckName(battle.deck_name || "");
      setBattleOpponentDeck(battle.opponent_deck || "");
      setBattleResult(battle.result);
      setBattleTurnOrder(battle.turn_order || "unknown");
      setBattleMemo(battle.memo || "");
      setBattleFormat(battle.format || "other");
      setShowBattleHistoryForm(true);
    }}
    className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 hover:text-black"
  >
    <span aria-hidden="true">⚙</span>
  </button>
</div>
            </div>
          ))}
        </div>
      )}
    </>
  );
})()}

  </div>
)}

{user &&
activeTab === "proxy" && (

<div className="p-4">

<button
    onClick={() => setActiveTab("tools")}
    className="border bg-white px-4 py-2 mb-6 hover:bg-gray-100"
  >
    ← 戻る
  </button>


  <h2 className="text-2xl font-bold mb-6">
    プロキシメーカー
  </h2>

  <div className="border rounded-lg p-6 bg-white">

    <h3 className="text-lg font-bold mb-4">
      カード登録
    </h3>

    <label className="inline-block bg-white border px-4 py-2 cursor-pointer hover:bg-gray-100">
      画像を追加
      <input
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {

          const files = Array.from(e.target.files || []);

          const newCards = files.map((file) => ({
            id: crypto.randomUUID(),
            file,
            previewUrl: URL.createObjectURL(file),
            quantity: 1,
          }));

          setProxyCards((prev) => [
            ...prev,
            ...newCards,
          ]);

          e.target.value = "";
        }}
      />
    </label>

    {proxyCards.length > 0 && (

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mt-6">

        {proxyCards.map((card) => (

          <div
            key={card.id}
            className="border rounded-lg p-2 bg-gray-50"
          >

<img
  src={card.previewUrl}
  alt=""
  className="w-full"
/>

<div className="flex flex-col items-center gap-2 mt-2">

  <div className="flex items-center justify-center gap-2">
    <button
      onClick={() => {
        setProxyCards((prev) =>
          prev.map((item) =>
            item.id === card.id
              ? {
                  ...item,
                  quantity: Math.max(0, item.quantity - 1),
                }
              : item
          )
        );
      }}
      className="border px-2 py-1"
    >
      −
    </button>

    <div className="w-8 text-center font-bold">
      {card.quantity}
    </div>

    <button
      onClick={() => {
        setProxyCards((prev) =>
          prev.map((item) =>
            item.id === card.id
              ? {
                  ...item,
                  quantity: item.quantity + 1,
                }
              : item
          )
        );
      }}
      className="border px-2 py-1"
    >
      ＋
    </button>
  </div>

  <div className="flex items-center justify-center gap-2">

    <button
      onClick={() => {
        URL.revokeObjectURL(card.previewUrl);

        setProxyCards((prev) =>
          prev.filter((item) => item.id !== card.id)
        );
      }}
      className="border px-3 py-1 text-red-600"
    >
      🗑
    </button>

    <label className="border px-3 py-1 cursor-pointer inline-block">
      ✎
      <input
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const newFile = e.target.files?.[0];
          if (!newFile) return;

          const newPreviewUrl = URL.createObjectURL(newFile);

          setProxyCards((prev) =>
            prev.map((item) =>
              item.id === card.id
                ? {
                    ...item,
                    file: newFile,
                    previewUrl: newPreviewUrl,
                  }
                : item
            )
          );

          URL.revokeObjectURL(card.previewUrl);
          e.target.value = "";
        }}
      />
    </label>

  </div>

</div>
</div>
))}

</div>
)}

</div>

{proxyPrintCards.length > 0 && (
  <div className="mt-10">

    <h3 className="text-lg font-bold mb-4">
      印刷プレビュー
    </h3>

<button
  onClick={createProxyPDF}
  className="border px-4 py-2 mb-4 hover:bg-gray-100"
>
  PDFを作成
</button>

    <div className="space-y-8">

{proxyPages.map((page, pageIndex) => (

  <div className="w-[85mm] h-[121.34mm] md:w-[210mm] md:h-[297mm] mx-auto">

    <div
      key={pageIndex}
      className="mx-auto bg-white border shadow-sm origin-top-left scale-[0.42857] -translate-x-4 md:scale-100 md:translate-x-0"
      style={{
        width: "210mm",
        height: "297mm",
        padding: "19.5mm 16.5mm",
        boxSizing: "border-box",
      }}
    >

<div
  className="grid grid-cols-3"
  style={{
    width: "177mm",
    height: "258mm",
    gridTemplateRows: "repeat(3, 86mm)",
    gridTemplateColumns: "repeat(3, 59mm)",
  }}
>

 {page.map((card, cardIndex) => (

<div
  key={`${card.id}-${cardIndex}`}
  style={{
    width: "59mm",
    height: "86mm",
  }}
>
  <img
    src={card.previewUrl}
    alt=""
    style={{
      width: "59mm",
      height: "86mm",
      objectFit: "fill",
      display: "block",
    }}
  />
</div>

))}

</div>
</div>
</div>
))}

</div>

</div>
)}
<div className="h-20" />
</div>

)}

{user && activeTab === "favorite" && (
  <div className="pb-20 md:pb-0">
    {/*
    <h2 className="text-3xl font-bold mb-6">
      お気に入り一覧
    </h2>
    */}
    <div className="grid grid-cols-3 gap-2 md:grid-cols-10 md:gap-4">
      {favoriteCards.map((item) => (
        <div
          key={item.id}
          className="border rounded p-1 md:p-3 bg-white cursor-pointer flex flex-col items-center gap-1 md:gap-2"
          onClick={() => {
            setPreviousTab("favorite");
            window.history.pushState({ view: "favorite-detail" }, "", "");
            setHomeDetailFrom("favorite");
            setSelectedHomeCard(item.cards);
            loadCollection(item.cards.id);
            setHomeView("detail");
            setActiveTab("home");
            window.scrollTo({ top: 0, behavior: "instant" });
          }}
        >
          {item.cards?.image_url && (
            <img
              src={getCardImage(item.cards)}
              alt=""
              className="w-full object-contain"
            />
          )}

          {/* スマホ版：不足枚数のみ */}
          <div className="text-xs text-center md:hidden">
            不足：{item.shortage_count || 0}
          </div>

          {/* PC版：カード名・所持数・不足数 */}
          <div className="hidden md:block w-full">
            <div className="text-sm font-semibold break-words">
              {item.cards?.card_name}
            </div>
            <div className="text-sm mt-1">
              <div>所持：{item.owned_count || 0}</div>
              <div>不足：{item.shortage_count || 0}</div>
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
)}

{user && activeTab === "wanted" && (

<div>
{/*
  <h2 className="text-3xl font-bold mb-6">
    欲しいもの一覧
  </h2>
*/}
  <div className="grid grid-cols-2 md:grid-cols-10 gap-4">

    {wantedCards.map((item) => (

      <div
        key={item.id}
        className="border rounded p-3 bg-white cursor-pointer"
        onClick={() => {

setPreviousTab("wanted");

window.history.pushState(
  { view: "wanted-detail" },
  "",
  ""
);

setHomeDetailFrom("wanted");
setSelectedHomeCard(item.cards);
loadCollection(item.cards.id);
setHomeView("detail");
setActiveTab("home");
  window.scrollTo({
  top: 0,
  behavior: "instant"
});
}}
      >

        {item.cards?.image_url && (
          <img
            src={getCardImage(item.cards)}
            alt=""
            className="w-full"
          />
        )}

<div className="font-semibold mt-2 line-clamp-2">
  {item.cards?.card_name}
</div>

<div className="text-sm mt-1">
  所持：{item.owned_count || 0} / 不足：{item.shortage_count || 0}
</div>

      </div>

    ))}

   </div>

</div>

)}

{user &&activeTab === "deck" && (

<div>

{deckView === "list" && (

    <>

{/* 
<h2 className="text-2xl md:text-4xl font-bold">
  デッキ一覧
</h2>
*/}

<div className="p-0 mb-3 md:mb-0 md:p-4">
  <input
    type="text"
    value={deckSearch}
    onChange={(e) => setDeckSearch(e.target.value)}
    placeholder="デッキ検索"
    className="border rounded p-3 w-[300px]"
  />
</div>

<div className="overflow-x-auto mb-4 md:mb-0">
  <div className="flex w-max items-center gap-2 md:w-auto">
    <button
      onClick={() => {
        setSelectedDeck(null);
        setDeckName("");
        setDeckNation("");
        setRideG3(null);
        setRideG2(null);
        setRideG1(null);
        setRideG0(null);
        setRideGenerator(null);
        setMainDeck([]);
        setGDeck([]);
        setFinisherDeck([]);
        setDeckView("edit");
      }}
      className="shrink-0 bg-blue-500 text-white px-3 py-2 text-sm md:px-4 md:py-2 md:text-2xl rounded"
    >
      ＋ 新規デッキ
    </button>

    <button
      onClick={() => {
        setOnePlayerMode(true);
      }}
      className="shrink-0 bg-green-500 text-white px-3 py-2 text-sm md:px-4 md:py-2 md:text-2xl rounded"
    >
      1人回し
    </button>

    <div className="inline-flex shrink-0 items-center gap-1">
      <button
        onClick={() => setDecklogSelectMode(true)}
        className="shrink-0 bg-black text-white px-3 py-2 text-sm md:px-4 md:py-2 md:text-2xl rounded"
      >
        デッキログへ登録
      </button>

      <button
        type="button"
        onClick={() => setDecklogHelpOpen(true)}
        aria-label="デッキログ登録の使い方"
        className="shrink-0 bg-black text-white border border-white/40 rounded-full w-8 h-8 text-lg font-bold"
      >
        ？
      </button>
    </div>
  </div>
</div>

<div className="mt-6 grid grid-cols-2 md:flex md:flex-wrap gap-4 w-full">
  {decks
  .filter((deck) =>
    deck.deck_name
      ?.toLowerCase()
      .includes(
        deckSearch.toLowerCase()
      )
  )
  .map((deck) => (

<div
  key={deck.id}
  className="
relative
border
rounded
p-2
bg-white
cursor-pointer
hover:bg-gray-100
active:scale-[0.97]
active:brightness-90
transition-transform
duration-75

w-full
md:w-[320px]

flex
flex-col
md:flex-row

items-center
md:items-start

gap-2

h-[120px]
md:h-[150px]
"
    
onClick={async () => {

if (decklogSelectMode) {
  await createDecklogTransfer(deck);
  setDecklogSelectMode(false);
  return;
}

if (onePlayerMode) {
  setSelectedDeck(deck);

const g3Card = deck.ride_g3_temporary_id
  ? await loadTemporaryCardById(deck.ride_g3_temporary_id)
  : await loadCardById(deck.ride_g3);

const g2Card = deck.ride_g2_temporary_id
  ? await loadTemporaryCardById(deck.ride_g2_temporary_id)
  : await loadCardById(deck.ride_g2);

const g1Card = deck.ride_g1_temporary_id
  ? await loadTemporaryCardById(deck.ride_g1_temporary_id)
  : await loadCardById(deck.ride_g1);

const g0Card = deck.ride_g0_temporary_id
  ? await loadTemporaryCardById(deck.ride_g0_temporary_id)
  : await loadCardById(deck.ride_g0);

setRideG3(g3Card);
setRideG2(g2Card);
setRideG1(g1Card);
setRideG0(g0Card);

const refreshedOnePlayerDeck = await refreshDeckCards(
  deck.main_deck || []
);

const shuffledDeck = [...refreshedOnePlayerDeck];

for (let i = shuffledDeck.length - 1; i > 0; i--) {
  const j = Math.floor(Math.random() * (i + 1));
  [shuffledDeck[i], shuffledDeck[j]] = [shuffledDeck[j], shuffledDeck[i]];
}

const initialHand = shuffledDeck.slice(0, 5);
const remainingDeck = shuffledDeck.slice(5);

setHandCards(initialHand);
setOnePlayerDeck(remainingDeck);

setRideGrade(0);
setOnePlayerMode(false);

setDeckView("onePlayer");
return;
}

  setCardSearch("");
  setSearchCardType("");
  setSearchGrade("");
setSearchRarity("");
setSearchTrigger("");
setSearchParallel("");

setSelectedDeck(deck);

setDeckName(
deck.deck_name
);

setSelectedDeck(deck);

setDeckNation(
deck.nation || ""
);
await loadNationCards(
deck.nation || "",
"",
"",
"",
"",
""
);

setTimeout(()=>{
loadNationCards(
deck.nation || ""
);
},0);


 // loadNationCards(
// deck.nation || ""
// );

const g3Card = deck.ride_g3_temporary_id
  ? await loadTemporaryCardById(deck.ride_g3_temporary_id)
  : await loadCardById(deck.ride_g3);

const g2Card = deck.ride_g2_temporary_id
  ? await loadTemporaryCardById(deck.ride_g2_temporary_id)
  : await loadCardById(deck.ride_g2);

const g1Card = deck.ride_g1_temporary_id
  ? await loadTemporaryCardById(deck.ride_g1_temporary_id)
  : await loadCardById(deck.ride_g1);

const g0Card = deck.ride_g0_temporary_id
  ? await loadTemporaryCardById(deck.ride_g0_temporary_id)
  : await loadCardById(deck.ride_g0);

const generatorCard = deck.ride_generator_temporary_id
  ? await loadTemporaryCardById(deck.ride_generator_temporary_id)
  : await loadCardById(deck.ride_generator);
setRideG3(
  g3Card
);

setRideG2(
  g2Card
);

setRideG1(
  g1Card
);

setRideG0(
  g0Card
);

setRideGenerator(
  generatorCard
);

const refreshedMainDeck = await refreshDeckCards(deck.main_deck || []);
const refreshedGDeck = await refreshDeckCards(deck.g_deck || []);
const refreshedFinisherDeck = await refreshDeckCards(deck.finisher_deck || []);

setMainDeck(refreshedMainDeck);
setGDeck(refreshedGDeck);
setFinisherDeck(refreshedFinisherDeck);

setDeckView("edit");

}}
  >

  <div className="flex gap-4 w-full">

  <img
    src={deckRideG3Images[deck.id]}
    alt=""
    className="
      w-[70px]
      h-[95px]
      md:w-[90px]
      md:h-[120px]
      object-cover
      border
      rounded
      shrink-0
    "
  />

  <div className="flex-1">

    <div
className="
  font-bold
  text-xs
  md:text-xl
  break-words
  leading-tight
"
>
  {deck.deck_name}
</div>

  </div>

</div>

<button
  onClick={(e) => {

    e.stopPropagation();

    copyDeck(deck);

  }}
  className="
  absolute
  bottom-2
  md:bottom-3
  right-12
  text-blue-500
  text-lg
  font-bold
"
>
  ⧉
</button>

<button
  onClick={(e) => {

    e.stopPropagation();

    deleteDeck(deck.id);

  }}
  className="
  absolute
  bottom-2
  md:bottom-3
  right-4
  text-red-500
  text-xl
  font-bold
"
>
  ×
</button>

  </div>

))}

</div>

</>

)}

{deckView === "onePlayer" && (
<div className="p-4">

<div className="max-md:landscape:hidden">
  <button
    onClick={() => {
      setOnePlayerMode(false);
      setSelectedDeck(null);
      setDeckView("list");
    }}
    className="border rounded px-3 py-2 mb-4"
  >
    ← デッキ一覧
  </button>

  <h2 className="text-2xl font-bold mb-4">
    1人回し
  </h2>
</div>

<div id="game-board" className="w-full max-w-[1000px] mx-auto aspect-[16/10] border-2 border-gray-400 rounded-lg bg-gray-100 relative [@media(orientation:landscape)_and_(max-height:600px)]:fixed [@media(orientation:landscape)_and_(max-height:600px)]:inset-0 [@media(orientation:landscape)_and_(max-height:600px)]:z-[9999] [@media(orientation:landscape)_and_(max-height:600px)]:w-screen [@media(orientation:landscape)_and_(max-height:600px)]:h-[100dvh] [@media(orientation:landscape)_and_(max-height:600px)]:max-w-none [@media(orientation:landscape)_and_(max-height:600px)]:aspect-auto [@media(orientation:landscape)_and_(max-height:600px)]:mx-0 [@media(orientation:landscape)_and_(max-height:600px)]:border-0 [@media(orientation:landscape)_and_(max-height:600px)]:rounded-none">

  <div className="hidden max-md:portrait:flex absolute inset-0 z-[10000] items-center justify-center bg-black/50">
    <div className="bg-white rounded-lg px-6 py-4 text-center text-lg font-bold">
      画面を横にしてください
    </div>
  </div>

  {/* オーダー */}
  <div
  className="absolute top-[5%] left-[2%] flex flex-col items-center gap-2 cursor-pointer"
onClick={() => {
  // R → オーダー
if (selectedRZone) {
  selectMoveTarget("order");
  return;
}
  // 待機領域から選択中なら、移動先としてオーダーを指定
  if (selectedMoveSource === "bind") {
    selectMoveTarget("order");
    return;
  }

  // ダメージからオーダーへ
  if (selectedMoveSource === "damage") {
    selectMoveTarget("order");
    return;
  }

 // 手札からオーダーへ
if (selectedHandCardIndex !== null) {
  selectMoveTarget("order");
  return;
}

// オーダーにカードがある場合は、オーダーを移動元として選択
if (orderCard.length > 0) {
  setSelectedMoveSource((prev) =>
    prev === "order" ? null : "order"
  );
  return;
}
}}
>
  <span className="px-3 py-1 bg-blue-500 text-white rounded text-xs [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:text-lg mb-1">オーダー</span>

<div className="flex items-start">
  {orderCard.map((card, index) => (
<div
  key={index}
onClick={(e) => {
  e.stopPropagation();

  if (selectedMoveSource === "order" && selectedOrderIndex !== null) {
    if (selectedOrderIndex === index) {
      setSelectedOrderIndex(null);
      setSelectedMoveSource(null);
      return;
    }

    const sourceIndex = selectedOrderIndex;
    const targetIndex = index;

    setOrderCard((prev) => {
      const next = [...prev];
      [next[sourceIndex], next[targetIndex]] = [next[targetIndex], next[sourceIndex]];
      return next;
    });

    setRestedZones((prev) => {
      const next = new Set(prev);
      const sourceRested = prev.has(`order-${sourceIndex}`);
      const targetRested = prev.has(`order-${targetIndex}`);

      next.delete(`order-${sourceIndex}`);
      next.delete(`order-${targetIndex}`);

      if (sourceRested) next.add(`order-${targetIndex}`);
      if (targetRested) next.add(`order-${sourceIndex}`);

      return next;
    });

    setSelectedOrderIndex(null);
    setSelectedMoveSource(null);
    return;
  }

if (selectedOrderIndex === index && selectedMoveSource === "order") {
  clearCardSelections();
  return;
}

clearCardSelections();
setSelectedOrderIndex(index);
setSelectedMoveSource("order");
}}
  className={`relative shrink-0 w-[55px] h-[80px] rounded overflow-visible cursor-pointer first:ml-0 -ml-[28px] md:-ml-[38px] ${selectedMoveSource === "order" && selectedOrderIndex === index
  ? "ring-4 ring-blue-500 z-50"
  : ""}`}
>
<img
  src={faceDownCards.get(card) === "order" ? "/images/vanguard-card-back.jpg" : getCardImage(card)}
  alt=""
  className={`absolute top-1/2 left-1/2 object-cover ${
    restedZones.has(`order-${index}`)
      ? "w-[55px] h-[80px] -translate-x-1/2 -translate-y-1/2 rotate-90"
      : "w-full h-full -translate-x-1/2 -translate-y-1/2"
  }`}
/>
</div>
  ))}
</div>
</div>

{/* トリガー */}

{/* バインドゾーン */}
<div className="absolute top-[3%] right-[16%] [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:right-[18%] flex flex-col items-center gap-2">
<button
  onClick={() => {
    if (bindCards.length === 0) return;
    setIsBindViewerOpen(true);
    setSelectedBindIndex(null);
  }}
  className="px-3 py-1 bg-blue-500 text-white rounded text-xs [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:text-lg mb-1"
>
  バインド
</button>

  <div
    className={`w-[55px] h-[80px] border-2 border-dashed border-gray-400 rounded bg-white overflow-hidden ${
      selectedMoveSource === "bind" ? "ring-4 ring-blue-500" : ""
    }`}
    onClick={() => {
      // ダメージ → バインド
      if (selectedMoveSource === "damage") {
        selectMoveTarget("bind");
        return;
      }

      if (selectedMoveSource === "order") {
        selectMoveTarget("bind");
        return;
      }

      // 手札 → バインド
      if (selectedHandCardIndex !== null) {
        selectMoveTarget("bind");
        return;
      }

      // R → バインド
if (selectedRZone) {
  selectMoveTarget("bind");
  return;
}

// 移動元が選択されていない場合は一覧を開く
if (
  !selectedMoveSource &&
  selectedHandCardIndex === null &&
  bindCards.length > 0
) {
  setIsBindViewerOpen(true);
  return;
}

// バインド一覧を開く
if (bindCards.length > 0) {
  setIsBindViewerOpen(true);
  setSelectedBindIndex(null);
  return;
}
    }}
  >
    {bindCards.length > 0 ? (
      <div className="w-full h-full cursor-pointer">
        <img
          src={getCardImage(bindCards[bindCards.length - 1])}
          alt=""
          className="w-full h-full object-cover"
        />
      </div>
    ) : null}
  </div>
</div>

<div className="absolute top-[3%] right-[1%] flex flex-col items-start gap-2">

  {/* トリガーボタン */}
  <button
    onClick={() => {
      if (triggerCard) return;
      if (onePlayerDeck.length === 0) return;

      const [drawnCard, ...remainingDeck] = onePlayerDeck;

      setTriggerCard(drawnCard);
      setOnePlayerDeck(remainingDeck);
      setSelectedMoveSource(null);
    }}
    disabled={!!triggerCard || onePlayerDeck.length === 0}
   className="w-[70px] [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:w-[105px] translate-x-2 [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:translate-x-0 text-sm bg-blue-500 text-white px-2 py-1 rounded disabled:bg-gray-400 whitespace-nowrap"
  >
    トリガー 
  </button>

  {/* トリガー枠 ＋ リセット */}
  <div className="flex items-center gap-2">

    {/* トリガー枠 */}
    <div
      onClick={() => {
        // ダメージ → トリガー
        if (selectedMoveSource === "damage") {
          selectMoveTarget("trigger");
          return;
        }

        // ドロップ → トリガー
        if (selectedMoveSource === "drop") {
          selectMoveTarget("trigger");
          return;
        }

        // 手札 → トリガー
        if (selectedHandCardIndex !== null) {
          selectMoveTarget("trigger");
          return;
        }

        if (!triggerCard) return;

        setSelectedMoveSource((prev) =>
          prev === "trigger" ? null : "trigger"
        );
      }}
     className={`w-[80px] h-[55px] [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:w-[105px] [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:h-[75px] -translate-y-2 [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:translate-y-0 border-2 border-dashed rounded bg-white overflow-hidden cursor-pointer ${
        selectedMoveSource === "trigger"
          ? "ring-4 ring-blue-500"
          : "border-gray-400"
      }`}
    >
      {triggerCard ? (
        <div className="w-full h-full flex items-center justify-center overflow-hidden">
          <img
            src={getCardImage(triggerCard)}
            alt=""
            className="w-[55px] h-[80px] object-cover rotate-270"
          />
        </div>
      ) : null}
    </div>

    {/* リセット */}
    <button
      onClick={resetOnePlayerBoard}
     className="w-[28px] h-[70px] [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:w-[40px] [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:h-[105px] -translate-y-4 [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:translate-y-0 bg-gray-500 text-white rounded text-sm flex items-center justify-center"
    >
      <span className="[writing-mode:vertical-rl]">リセット</span>
    </button>

  </div>
</div>

{/* ダメージ */}
<div
  className="absolute top-[38%] [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:top-[35%] left-[0%] flex flex-col items-center cursor-pointer"
onClick={() => {
  // R → ダメージ
if (selectedRZone) {
  selectMoveTarget("damage");
  return;
}
 
  if (selectedMoveSource === "bind") {
    selectMoveTarget("damage");
    return;
  }

   // オーダー → ダメージ
  if (selectedMoveSource === "order") {
  selectMoveTarget("damage");
  return;
}

  // トリガー → ダメージ
if (selectedMoveSource === "trigger") {
  selectMoveTarget("damage");
  return;
}

  // 手札 → ダメージ
  if (selectedHandCardIndex !== null) {
    selectMoveTarget("damage");
  }
}}
>
<span className="px-3 py-1 bg-blue-500 text-white rounded text-xs [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:text-lg mb-1">
  ダメージ
</span>

<div className="relative w-[110px] h-[235px] md:w-[135px] md:h-[255px]">
{damageCards.map((card, i) => (
  <div
    key={i}
    onClick={(e) => {
      e.stopPropagation();

if (selectedDamageIndex === i && selectedMoveSource === "damage") {
  clearCardSelections();
  return;
}

clearCardSelections();
setSelectedDamageIndex(i);
setSelectedMoveSource("damage");
    }}
    className={`absolute left-1/2 cursor-pointer ${
  selectedMoveSource === "damage" && selectedDamageIndex === i
    ? "ring-4 ring-blue-500 rounded"
    : ""
}`}
style={{
  top: `${i * 26}px`,
  width: "105px",
  height: "75px",
  transform: "translateX(-50%)",
  zIndex: i,
}}
  >
<div
  className="absolute left-1/2 top-1/2 w-[55px] h-[80px] [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:w-[75px] [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:h-[105px] rounded bg-white overflow-hidden"
  style={{
    transform: "translate(-50%, -50%) rotate(270deg)",
  }}
>
  <img
    src={faceDownCards.get(card) === "damage" ? "/images/vanguard-card-back.jpg" : getCardImage(card)}
    alt=""
    className="w-full h-full object-cover"
  />
</div>
  </div>
))}
  </div>
</div>

{/* 前列左R */}
<div
 className="absolute top-[28%] left-[30%] [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:top-[23%] [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:left-[30%] flex flex-col items-center gap-2 cursor-pointer"
onClick={() => {
  if (selectedMoveSource === "bind") {
    selectMoveTarget("frontLeft");
    return;
  }

if (selectedMoveSource === "order") {
  setSelectedRZone("frontLeft");
  selectMoveTarget("frontLeft");
  setSelectedOrderIndex(null);
  setSelectedMoveSource(null);
  setSelectedMoveTarget(null);
  return;
}

if (selectedMoveSource === "damage") {
  setSelectedRZone("frontLeft");
  selectMoveTarget("frontLeft");
  setSelectedDamageIndex(null);
  setSelectedMoveSource(null);
  setSelectedMoveTarget(null);
  return;
}

if (selectedMoveSource === "vanguard") {
  console.log("V→R", {
  vanguardCard,
  frontLeftRCard,
  movedRideVanguard,
  rideGrade,
  rideG0,
  rideG1,
  rideG2,
  rideG3,
});
  const vCard =
    vanguardCard ??
    (rideGrade === 0 ? rideG0 :
     rideGrade === 1 ? rideG1 :
     rideGrade === 2 ? rideG2 :
     rideG3);

  if (!vCard) return;

if (frontLeftRCard) {
  const rCard = frontLeftRCard;

  if (movedRideVanguard) {
    if (rideGrade === 0) {
      setRideG0(movedRideVanguard);
    } else if (rideGrade === 1) {
      setRideG1(movedRideVanguard);
    } else if (rideGrade === 2) {
      setRideG2(movedRideVanguard);
    } else {
      setRideG3(movedRideVanguard);
    }

    setVanguardCard(null);
    setFrontLeftRCard(vCard);
    setMovedRideVanguard(null);
    
  } else if (vanguardCard) {
    const currentVCard = vanguardCard;
    setVanguardCard(rCard);
    setFrontLeftRCard(currentVCard);

  } else {
    setMovedRideVanguard(vCard);
    setVanguardCard(rCard);
    setFrontLeftRCard(vCard);

    if (rideGrade === 0) {
      setRideG0(null);
    } else if (rideGrade === 1) {
      setRideG1(null);
    } else if (rideGrade === 2) {
      setRideG2(null);
    } else {
      setRideG3(null);
    }
  }

  setRestedZones((prev) => {
      const next = new Set(prev);
      const vRested = prev.has("vanguard");
      const rRested = prev.has("frontLeft");

      next.delete("vanguard");
      next.delete("frontLeft");

      if (rRested) next.add("vanguard");
      if (vRested) next.add("frontLeft");

      return next;
    });

    setSelectedMoveSource(null);
    setSelectedRZone(null);
    setSelectedMoveTarget(null);
    return;
  }

  setFrontLeftRCard(vCard);

if (vanguardCard) {
  setVanguardCard(null);
} else {
  setMovedRideVanguard(vCard);

  if (rideGrade === 0) {
    setRideG0(null);
  } else if (rideGrade === 1) {
    setRideG1(null);
  } else if (rideGrade === 2) {
    setRideG2(null);
  } else {
    setRideG3(null);
  }
}

  setRestedZones((prev) => {
    const next = new Set(prev);

    if (prev.has("vanguard")) {
      next.delete("vanguard");
      next.add("frontLeft");
    }

    return next;
  });

  setSelectedMoveSource(null);
  setSelectedRZone(null);
  setSelectedMoveTarget(null);
  return;
}

if (selectedRZone && selectedRZone !== "frontLeft") {
  selectMoveTarget("frontLeft");
  return;
}

if (frontLeftRCard) {
  if (selectedRZone === "frontLeft") {
    clearCardSelections();
    return;
  }

  clearCardSelections();
  setSelectedRZone("frontLeft");
  return;
}

  if (selectedHandCardIndex === null) return;
  const card = handCards[selectedHandCardIndex];
  if (!card) return;

  setFrontLeftRCard(card);
  setHandCards((prev) => prev.filter((_, index) => index !== selectedHandCardIndex));
  setSelectedHandCardIndex(null);
}}
>
<div className={`w-[55px] h-[80px] [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:w-[75px] [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:h-[105px] rounded relative ${
  !frontLeftRCard ? "border-2 border-dashed border-gray-400 bg-white" : ""
} ${
  selectedRZone === "frontLeft" ? "ring-4 ring-blue-500" : ""
}`}>
{frontLeftRCard ? (
  <img
    src={faceDownCards.get(frontLeftRCard) === "frontLeft" ? "/images/vanguard-card-back.jpg" : getCardImage(frontLeftRCard)}
    alt=""
    className={`w-full h-full object-cover ${
      restedZones.has("frontLeft") ? "rotate-90" : ""
    }`}
  />
) : (
      <span className="flex w-full h-full items-center justify-center text-sm md:text-lg">
        R
      </span>
    )}
  </div>
</div>

{/* V */}
<div
  className="absolute top-[9%] [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:top-[11%] left-1/2 -translate-x-1/2 -translate-y-2 flex flex-col items-center gap-2 cursor-pointer"
onClick={() => {
if (selectedRZone === "frontLeft") {
  const rCard = frontLeftRCard;

  if (!rCard) return;

const isRideLineV = vanguardCard === null && !movedRideVanguard;

const vCard =
  vanguardCard ??
  (rideGrade === 0 ? rideG0 :
   rideGrade === 1 ? rideG1 :
   rideGrade === 2 ? rideG2 :
   rideG3);

  if (!vCard) return;

  if (movedRideVanguard) {
  if (rideGrade === 0) {
    setRideG0(movedRideVanguard);
  } else if (rideGrade === 1) {
    setRideG1(movedRideVanguard);
  } else if (rideGrade === 2) {
    setRideG2(movedRideVanguard);
  } else {
    setRideG3(movedRideVanguard);
  }

setFrontLeftRCard(vanguardCard);
setVanguardCard(null);
setMovedRideVanguard(null);

  setRestedZones((prev) => {
    const next = new Set(prev);
    const rRested = prev.has("frontLeft");

    next.delete("frontLeft");
    next.delete("vanguard");

    if (rRested) next.add("vanguard");

    return next;
  });

  setSelectedMoveSource(null);
  setSelectedRZone(null);
  setSelectedMoveTarget(null);
  return;
}

if (isRideLineV) {
  setMovedRideVanguard(vCard);
  setVanguardCard(rCard);
} else {
  setVanguardCard(rCard);
}

setFrontLeftRCard(vCard);

  setRestedZones((prev) => {
    const next = new Set(prev);
    const vRested = prev.has("vanguard");
    const rRested = prev.has("frontLeft");

    next.delete("vanguard");
    next.delete("frontLeft");

    if (rRested) next.add("vanguard");
    if (vRested) next.add("frontLeft");

    return next;
  });

  setSelectedMoveSource(null);
  setSelectedRZone(null);
  setSelectedMoveTarget(null);
  return;
}

if (selectedRZone === "frontRight") {
  const rCard = frontRightRCard;

  if (!rCard) return;

  const isRideLineV = vanguardCard === null && !movedRideVanguard;

  const vCard =
    vanguardCard ??
    (rideGrade === 0 ? rideG0 :
     rideGrade === 1 ? rideG1 :
     rideGrade === 2 ? rideG2 :
     rideG3);

  if (!vCard) return;

  if (movedRideVanguard) {
    if (rideGrade === 0) {
      setRideG0(movedRideVanguard);
    } else if (rideGrade === 1) {
      setRideG1(movedRideVanguard);
    } else if (rideGrade === 2) {
      setRideG2(movedRideVanguard);
    } else {
      setRideG3(movedRideVanguard);
    }

    setFrontRightRCard(vanguardCard);
    setVanguardCard(null);
    setMovedRideVanguard(null);

    setRestedZones((prev) => {
      const next = new Set(prev);
      const rRested = prev.has("frontRight");

      next.delete("frontRight");
      next.delete("vanguard");

      if (rRested) next.add("vanguard");

      return next;
    });

    setSelectedMoveSource(null);
    setSelectedRZone(null);
    setSelectedMoveTarget(null);
    return;
  }

  if (isRideLineV) {
    setMovedRideVanguard(vCard);
    setVanguardCard(rCard);
  } else {
    setVanguardCard(rCard);
  }

  setFrontRightRCard(vCard);

  setRestedZones((prev) => {
    const next = new Set(prev);
    const vRested = prev.has("vanguard");
    const rRested = prev.has("frontRight");

    next.delete("vanguard");
    next.delete("frontRight");

    if (rRested) next.add("vanguard");
    if (vRested) next.add("frontRight");

    return next;
  });

  setSelectedMoveSource(null);
  setSelectedRZone(null);
  setSelectedMoveTarget(null);
  return;
}

if (selectedRZone === "backLeft") {
  const rCard = backLeftRCard;

  if (!rCard) return;

  const isRideLineV = vanguardCard === null && !movedRideVanguard;

  const vCard =
    vanguardCard ??
    (rideGrade === 0 ? rideG0 :
     rideGrade === 1 ? rideG1 :
     rideGrade === 2 ? rideG2 :
     rideG3);

  if (!vCard) return;

  if (movedRideVanguard) {
    if (rideGrade === 0) {
      setRideG0(movedRideVanguard);
    } else if (rideGrade === 1) {
      setRideG1(movedRideVanguard);
    } else if (rideGrade === 2) {
      setRideG2(movedRideVanguard);
    } else {
      setRideG3(movedRideVanguard);
    }

    setBackLeftRCard(vanguardCard);
    setVanguardCard(null);
    setMovedRideVanguard(null);

    setRestedZones((prev) => {
      const next = new Set(prev);
      const rRested = prev.has("backLeft");

      next.delete("backLeft");
      next.delete("vanguard");

      if (rRested) next.add("vanguard");

      return next;
    });

    setSelectedMoveSource(null);
    setSelectedRZone(null);
    setSelectedMoveTarget(null);
    return;
  }

  if (isRideLineV) {
    setMovedRideVanguard(vCard);
    setVanguardCard(rCard);
  } else {
    setVanguardCard(rCard);
  }

  setBackLeftRCard(vCard);

  setRestedZones((prev) => {
    const next = new Set(prev);
    const vRested = prev.has("vanguard");
    const rRested = prev.has("backLeft");

    next.delete("vanguard");
    next.delete("backLeft");

    if (rRested) next.add("vanguard");
    if (vRested) next.add("backLeft");

    return next;
  });

  setSelectedMoveSource(null);
  setSelectedRZone(null);
  setSelectedMoveTarget(null);
  return;
}

if (selectedRZone === "backCenter") {
  const rCard = backCenterRCard;

  if (!rCard) return;

  const isRideLineV = vanguardCard === null && !movedRideVanguard;

  const vCard =
    vanguardCard ??
    (rideGrade === 0 ? rideG0 :
     rideGrade === 1 ? rideG1 :
     rideGrade === 2 ? rideG2 :
     rideG3);

  if (!vCard) return;

  if (movedRideVanguard) {
    if (rideGrade === 0) {
      setRideG0(movedRideVanguard);
    } else if (rideGrade === 1) {
      setRideG1(movedRideVanguard);
    } else if (rideGrade === 2) {
      setRideG2(movedRideVanguard);
    } else {
      setRideG3(movedRideVanguard);
    }

    setBackCenterRCard(vanguardCard);
    setVanguardCard(null);
    setMovedRideVanguard(null);

    setRestedZones((prev) => {
      const next = new Set(prev);
      const rRested = prev.has("backCenter");

      next.delete("backCenter");
      next.delete("vanguard");

      if (rRested) next.add("vanguard");

      return next;
    });

    setSelectedMoveSource(null);
    setSelectedRZone(null);
    setSelectedMoveTarget(null);
    return;
  }

  if (isRideLineV) {
    setMovedRideVanguard(vCard);
    setVanguardCard(rCard);
  } else {
    setVanguardCard(rCard);
  }

  setBackCenterRCard(vCard);

  setRestedZones((prev) => {
    const next = new Set(prev);
    const vRested = prev.has("vanguard");
    const rRested = prev.has("backCenter");

    next.delete("vanguard");
    next.delete("backCenter");

    if (rRested) next.add("vanguard");
    if (vRested) next.add("backCenter");

    return next;
  });

  setSelectedMoveSource(null);
  setSelectedRZone(null);
  setSelectedMoveTarget(null);
  return;
}

if (selectedRZone === "backRight") {
  const rCard = backRightRCard;

  if (!rCard) return;

  const isRideLineV = vanguardCard === null && !movedRideVanguard;

  const vCard =
    vanguardCard ??
    (rideGrade === 0 ? rideG0 :
     rideGrade === 1 ? rideG1 :
     rideGrade === 2 ? rideG2 :
     rideG3);

  if (!vCard) return;

  if (movedRideVanguard) {
    if (rideGrade === 0) {
      setRideG0(movedRideVanguard);
    } else if (rideGrade === 1) {
      setRideG1(movedRideVanguard);
    } else if (rideGrade === 2) {
      setRideG2(movedRideVanguard);
    } else {
      setRideG3(movedRideVanguard);
    }

    setBackRightRCard(vanguardCard);
    setVanguardCard(null);
    setMovedRideVanguard(null);

    setRestedZones((prev) => {
      const next = new Set(prev);
      const rRested = prev.has("backRight");

      next.delete("backRight");
      next.delete("vanguard");

      if (rRested) next.add("vanguard");

      return next;
    });

    setSelectedMoveSource(null);
    setSelectedRZone(null);
    setSelectedMoveTarget(null);
    return;
  }

  if (isRideLineV) {
    setMovedRideVanguard(vCard);
    setVanguardCard(rCard);
  } else {
    setVanguardCard(rCard);
  }

  setBackRightRCard(vCard);

  setRestedZones((prev) => {
    const next = new Set(prev);
    const vRested = prev.has("vanguard");
    const rRested = prev.has("backRight");

    next.delete("vanguard");
    next.delete("backRight");

    if (rRested) next.add("vanguard");
    if (vRested) next.add("backRight");

    return next;
  });

  setSelectedMoveSource(null);
  setSelectedRZone(null);
  setSelectedMoveTarget(null);
  return;
}

if (selectedMoveSource === "bind") {
  selectMoveTarget("vanguard");
  return;
}

  if (selectedMoveSource === "order") {
    selectMoveTarget("vanguard");
    return;
  }

  if (selectedMoveSource === "drop") {
    selectMoveTarget("vanguard");
    return;
  }

const selectedVanguard =
  vanguardCard ??
  (rideGrade === 0 ? rideG0 :
   rideGrade === 1 ? rideG1 :
   rideGrade === 2 ? rideG2 :
   rideG3);

if (selectedVanguard && selectedHandCardIndex === null) {
  setSelectedMoveSource((prev) =>
    prev === "vanguard" ? null : "vanguard"
  );
  setSelectedRZone(null);
  return;
}

if (selectedHandCardIndex === null) return;

  const card = handCards[selectedHandCardIndex];

  if (!card) return;

  const currentVanguard =
    vanguardCard ??
    (rideGrade === 0 ? rideG0 :
     rideGrade === 1 ? rideG1 :
     rideGrade === 2 ? rideG2 :
     rideG3);

  if (currentVanguard) {
    setSoulCards((prev) => [...prev, currentVanguard]);
  }

  setVanguardCard(card);

  setHandCards((prev) =>
    prev.filter((_, index) => index !== selectedHandCardIndex)
  );

  setSelectedHandCardIndex(null);
}}
>
<div className="grid grid-cols-3 gap-2 mb-2 -translate-y-4 md:translate-y-0">
  <button
    onClick={(e) => {
      e.stopPropagation();
      setIsSoulViewerOpen(true);
    }}
    disabled={soulCards.length === 0}
  className="px-2 py-1 bg-blue-500 text-white rounded text-xs md:text-sm disabled:bg-gray-400"
>
  ソウル
</button>

  <button
    onClick={(e) => {
      e.stopPropagation();

      if (rideGrade >= 3) return;

      const currentVanguard =
        vanguardCard ??
        (rideGrade === 0 ? rideG0 :
         rideGrade === 1 ? rideG1 :
         rideGrade === 2 ? rideG2 :
         rideG3);

if (currentVanguard) {
  setSoulCards((prev) => [...prev, currentVanguard]);
}

setRestedZones((prev) => {
  const next = new Set(prev);
  next.delete("vanguard");
  return next;
});

setRideGrade((prev) => prev + 1);
    }}
    disabled={rideGrade >= 3}
  className="px-2 py-1 bg-blue-500 text-white rounded text-xs md:text-sm disabled:bg-gray-400"
>
  ライド
</button>

<button
  onClick={(e) => {
    e.stopPropagation();
    if (!selectedFaceDownCard || !selectedFaceDownZone) return;

    toggleFaceDown(selectedFaceDownCard, selectedFaceDownZone);
    setSelectedMoveSource(null);
    setSelectedRZone(null);
    setSelectedOrderIndex(null);
    setSelectedDamageIndex(null);
  }}
  disabled={!selectedFaceDownCard || !selectedFaceDownZone}
  className="px-2 py-1 bg-blue-500 text-white rounded text-xs md:text-sm disabled:bg-gray-400"
>
  {isSelectedCardFaceDown ? "表" : "裏"}
</button>

  <button
    onClick={(e) => {
      e.stopPropagation();

      if (selectedHandCardIndex !== null) {
        const card = handCards[selectedHandCardIndex];
        if (!card) return;

        setSoulCards((prev) => [...prev, card]);
        setHandCards((prev) =>
          prev.filter((_, index) => index !== selectedHandCardIndex)
        );
        setSelectedHandCardIndex(null);
        return;
      }

if (selectedRZone === "frontLeft" && frontLeftRCard) {
  setSoulCards((prev) => [...prev, frontLeftRCard]);
  setFrontLeftRCard(null);
  setRestedZones((prev) => {
    const next = new Set(prev);
    next.delete("frontLeft");
    return next;
  });
  setSelectedRZone(null);
  return;
}

if (selectedRZone === "frontRight" && frontRightRCard) {
  setSoulCards((prev) => [...prev, frontRightRCard]);
  setFrontRightRCard(null);
  setRestedZones((prev) => {
    const next = new Set(prev);
    next.delete("frontRight");
    return next;
  });
  setSelectedRZone(null);
  return;
}

if (selectedRZone === "backLeft" && backLeftRCard) {
  setSoulCards((prev) => [...prev, backLeftRCard]);
  setBackLeftRCard(null);
  setRestedZones((prev) => {
    const next = new Set(prev);
    next.delete("backLeft");
    return next;
  });
  setSelectedRZone(null);
  return;
}

if (selectedRZone === "backCenter" && backCenterRCard) {
  setSoulCards((prev) => [...prev, backCenterRCard]);
  setBackCenterRCard(null);
  setRestedZones((prev) => {
    const next = new Set(prev);
    next.delete("backCenter");
    return next;
  });
  setSelectedRZone(null);
  return;
}

if (selectedRZone === "backRight" && backRightRCard) {
  setSoulCards((prev) => [...prev, backRightRCard]);
  setBackRightRCard(null);
  setRestedZones((prev) => {
    const next = new Set(prev);
    next.delete("backRight");
    return next;
  });
  setSelectedRZone(null);
  return;
}

      if (selectedMoveSource === "bind") {
        const card = bindCards[bindCards.length - 1];
        if (!card) return;

        setSoulCards((prev) => [...prev, card]);
        setBindCards((prev) => prev.slice(0, -1));
        setSelectedMoveSource(null);
        return;
      }

      if (selectedMoveSource === "damage" && selectedDamageIndex !== null) {
        const card = damageCards[selectedDamageIndex];
        if (!card) return;

        setSoulCards((prev) => [...prev, card]);
        setFaceDownCards((prev) => {
        const next = new Map(prev);
        next.delete(card);
        return next;
        });
        setDamageCards((prev) =>
          prev.filter((_, index) => index !== selectedDamageIndex)
        );
        setSelectedDamageIndex(null);
        setSelectedMoveSource(null);
        return;
      }

      if (selectedMoveSource === "order" && selectedOrderIndex !== null) {
        const card = orderCard[selectedOrderIndex];
        if (!card) return;

        setSoulCards((prev) => [...prev, card]);
        setOrderCard((prev) =>
          prev.filter((_, index) => index !== selectedOrderIndex)
        );
        setSelectedOrderIndex(null);
        setSelectedMoveSource(null);
        return;
      }
    }}
className="px-2 py-1 bg-blue-500 text-white rounded text-xs md:text-sm"
>
  ソウルへ
</button>

<button
  onClick={(e) => {
    e.stopPropagation();
    handleRestStand();
  }}
  disabled={
    selectedMoveSource !== "order" &&
    selectedMoveSource !== "vanguard" &&
    !selectedRZone
  }
  className="px-2 py-1 bg-blue-500 text-white rounded text-xs md:text-sm disabled:bg-gray-400"
>
  {isSelectedCardRested ? "スタンド" : "レスト"}
</button>

<button
  onClick={(e) => {
    e.stopPropagation();

    // 手札 → 除外
    if (selectedHandCardIndex !== null) {
      selectMoveTarget("excluded");
      return;
    }

    // ダメージ → 除外
    if (selectedMoveSource === "damage") {
      selectMoveTarget("excluded");
      return;
    }

    // オーダー → 除外
    if (selectedMoveSource === "order") {
      selectMoveTarget("excluded");
      return;
    }

    // R → 除外
    if (selectedRZone) {
      selectMoveTarget("excluded");
      return;
    }

    // V → 除外
    if (selectedMoveSource === "vanguard") {
      selectMoveTarget("excluded");
      return;
    }

    // トリガー → 除外
    if (selectedMoveSource === "trigger") {
      selectMoveTarget("excluded");
      return;
    }

    // 待機領域 → 除外
    if (selectedMoveSource === "waiting") {
      selectMoveTarget("excluded");
      return;
    }

    // 選択なし → 除外一覧を開く
    setIsExcludedViewerOpen(true);
  }}
  className="px-2 py-1 bg-blue-500 text-white rounded text-xs md:text-sm"
>
  除外
</button>

</div>
<div className={`w-[55px] h-[80px] [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:w-[75px] [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:h-[105px] rounded relative ${
  !displayedVanguard ? "border-2 border-dashed border-gray-400 bg-white" : ""
} ${
  selectedMoveSource === "vanguard" ? "ring-4 ring-blue-500" : ""
}`}>

{displayedVanguard ? (
  <img
    src={faceDownCards.get(displayedVanguard) === "vanguard" ? "/images/vanguard-card-back.jpg" : getCardImage(displayedVanguard)}
    alt=""
className={`w-full h-full object-cover ${
  restedZones.has("vanguard") ? "rotate-90" : ""
}`}
  />
) : (
  <span className="absolute inset-0 flex items-center justify-center text-sm md:text-lg">
    V
  </span>
)}
</div>
</div>

{/* 前列右R */}
<div
  className="absolute top-[28%] right-[30%] [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:top-[23%] [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:right-[30%] flex flex-col items-center gap-2 cursor-pointer"
  onClick={() => {
    if (selectedMoveSource === "bind") {
      selectMoveTarget("frontRight");
      return;
    }

if (selectedMoveSource === "order") {
  setSelectedRZone("frontRight");
  selectMoveTarget("frontRight");
  setSelectedOrderIndex(null);
  setSelectedMoveSource(null);
  setSelectedMoveTarget(null);
  return;
}

if (selectedMoveSource === "damage") {
  setSelectedRZone("frontRight");
  selectMoveTarget("frontRight");
  setSelectedDamageIndex(null);
  setSelectedMoveSource(null);
  setSelectedMoveTarget(null);
  return;
}

if (selectedMoveSource === "vanguard") {
  const vCard =
    vanguardCard ??
    (rideGrade === 0 ? rideG0 :
     rideGrade === 1 ? rideG1 :
     rideGrade === 2 ? rideG2 :
     rideG3);

  if (!vCard) return;

  if (frontRightRCard) {
    const rCard = frontRightRCard;

    if (movedRideVanguard) {
      if (rideGrade === 0) {
        setRideG0(movedRideVanguard);
      } else if (rideGrade === 1) {
        setRideG1(movedRideVanguard);
      } else if (rideGrade === 2) {
        setRideG2(movedRideVanguard);
      } else {
        setRideG3(movedRideVanguard);
      }

      setVanguardCard(null);
      setFrontRightRCard(vCard);
      setMovedRideVanguard(null);

    } else if (vanguardCard) {
      const currentVCard = vanguardCard;
      setVanguardCard(rCard);
      setFrontRightRCard(currentVCard);

    } else {
      setMovedRideVanguard(vCard);
      setVanguardCard(rCard);
      setFrontRightRCard(vCard);

      if (rideGrade === 0) {
        setRideG0(null);
      } else if (rideGrade === 1) {
        setRideG1(null);
      } else if (rideGrade === 2) {
        setRideG2(null);
      } else {
        setRideG3(null);
      }
    }

    setRestedZones((prev) => {
      const next = new Set(prev);
      const vRested = prev.has("vanguard");
      const rRested = prev.has("frontRight");

      next.delete("vanguard");
      next.delete("frontRight");

      if (rRested) next.add("vanguard");
      if (vRested) next.add("frontRight");

      return next;
    });

    setSelectedMoveSource(null);
    setSelectedRZone(null);
    setSelectedMoveTarget(null);
    return;
  }

  setFrontRightRCard(vCard);

  if (vanguardCard) {
    setVanguardCard(null);
  } else {
    setMovedRideVanguard(vCard);

    if (rideGrade === 0) {
      setRideG0(null);
    } else if (rideGrade === 1) {
      setRideG1(null);
    } else if (rideGrade === 2) {
      setRideG2(null);
    } else {
      setRideG3(null);
    }
  }

  setRestedZones((prev) => {
    const next = new Set(prev);

    if (prev.has("vanguard")) {
      next.delete("vanguard");
      next.add("frontRight");
    }

    return next;
  });

  setSelectedMoveSource(null);
  setSelectedRZone(null);
  setSelectedMoveTarget(null);
  return;
}

if (selectedRZone && selectedRZone !== "frontRight") {
  selectMoveTarget("frontRight");
  return;
}

if (frontRightRCard) {
  setSelectedMoveSource(null);
  setSelectedRZone((prev) =>
    prev === "frontRight" ? null : "frontRight"
  );
  return;
}

    if (selectedHandCardIndex === null) return;

    const card = handCards[selectedHandCardIndex];

    if (!card) return;

    setFrontRightRCard(card);

    setHandCards((prev) =>
      prev.filter((_, index) => index !== selectedHandCardIndex)
    );

    setSelectedHandCardIndex(null);
  }}
>
<div className={`w-[55px] h-[80px] [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:w-[75px] [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:h-[105px] rounded relative ${
  !frontRightRCard ? "border-2 border-dashed border-gray-400 bg-white" : ""
} ${
  selectedRZone === "frontRight" ? "ring-4 ring-blue-500" : ""
}`}>
{frontRightRCard ? (
  <img
    src={faceDownCards.get(frontRightRCard) === "frontRight" ? "/images/vanguard-card-back.jpg" : getCardImage(frontRightRCard)}
    alt=""
    className={`w-full h-full object-cover ${
      restedZones.has("frontRight") ? "rotate-90" : ""
    }`}
  />
) : (
  <span className="flex w-full h-full items-center justify-center text-sm md:text-lg">
    R
  </span>
)}
  </div>
</div>

{/* 山札 */}
<div className="absolute top-[30%] right-[5%] [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:right-[1%] flex flex-col items-center gap-2">
  <div className="flex items-center gap-2">
<div className="flex flex-col items-center gap-2 translate-y-4 md:translate-y-0 -translate-x-2 [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:translate-x-0">
  <button
   onClick={() => {
  if (selectedMoveSource === "bind") {
    if (bindCards.length === 0) return;

    const card = bindCards[bindCards.length - 1];
    if (!card) return;

    setOnePlayerDeck((prev) => [card, ...prev]);
    setBindCards((prev) => prev.slice(0, -1));
    setSelectedMoveSource(null);
    return;
  }

  if (selectedMoveSource === "damage" && selectedDamageIndex !== null) {
    const card = damageCards[selectedDamageIndex];
    if (!card) return;

    setOnePlayerDeck((prev) => [card, ...prev]);
    setDamageCards((prev) => prev.filter((_, index) => index !== selectedDamageIndex));
    setSelectedDamageIndex(null);
    setSelectedMoveSource(null);
    return;
  }

  if (selectedMoveSource === "trigger" && triggerCard) {
    setOnePlayerDeck((prev) => [triggerCard, ...prev]);
    setTriggerCard(null);
    setSelectedMoveSource(null);
    return;
  }

if (selectedMoveSource === "order" && selectedOrderIndex !== null) {
  const card = orderCard[selectedOrderIndex];
  if (!card) return;

  setOnePlayerDeck((prev) => [card, ...prev]);
  setOrderCard((prev) =>
    prev.filter((_, index) => index !== selectedOrderIndex)
  );
  setSelectedOrderIndex(null);
  setSelectedMoveSource(null);
  return;
}

if (selectedRZone === "frontLeft" && frontLeftRCard) {
  setOnePlayerDeck((prev) => [frontLeftRCard, ...prev]);
  setFrontLeftRCard(null);
  setRestedZones((prev) => {
    const next = new Set(prev);
    next.delete("frontLeft");
    return next;
  });
  setSelectedRZone(null);
  return;
}

if (selectedRZone === "frontRight" && frontRightRCard) {
  setOnePlayerDeck((prev) => [frontRightRCard, ...prev]);
  setFrontRightRCard(null);
  setRestedZones((prev) => {
    const next = new Set(prev);
    next.delete("frontRight");
    return next;
  });
  setSelectedRZone(null);
  return;
}

if (selectedRZone === "backLeft" && backLeftRCard) {
  setOnePlayerDeck((prev) => [backLeftRCard, ...prev]);
  setBackLeftRCard(null);
  setRestedZones((prev) => {
    const next = new Set(prev);
    next.delete("backLeft");
    return next;
  });
  setSelectedRZone(null);
  return;
}

if (selectedRZone === "backCenter" && backCenterRCard) {
  setOnePlayerDeck((prev) => [backCenterRCard, ...prev]);
  setBackCenterRCard(null);
  setRestedZones((prev) => {
    const next = new Set(prev);
    next.delete("backCenter");
    return next;
  });
  setSelectedRZone(null);
  return;
}

if (selectedRZone === "backRight" && backRightRCard) {
  setOnePlayerDeck((prev) => [backRightRCard, ...prev]);
  setBackRightRCard(null);
  setRestedZones((prev) => {
    const next = new Set(prev);
    next.delete("backRight");
    return next;
  });
  setSelectedRZone(null);
  return;
}

  if (selectedHandCardIndex !== null) {
    const card = handCards[selectedHandCardIndex];
    if (!card) return;

    setOnePlayerDeck((prev) => [card, ...prev]);
    setHandCards((prev) => prev.filter((_, index) => index !== selectedHandCardIndex));
    setSelectedHandCardIndex(null);
  }
}}
    disabled={onePlayerDeck.length === 0}
    className="px-2 py-1 text-xs [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:px-3 [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:text-base bg-blue-500 text-white rounded disabled:bg-gray-400"
  >
    山札上
  </button>

  <button
onClick={() => {
  if (selectedMoveSource === "bind") {
    if (bindCards.length === 0) return;

    const card = bindCards[bindCards.length - 1];
    if (!card) return;

    setOnePlayerDeck((prev) => [...prev, card]);
    setBindCards((prev) => prev.slice(0, -1));
    setSelectedMoveSource(null);
    return;
  }

  if (selectedMoveSource === "damage" && selectedDamageIndex !== null) {
    const card = damageCards[selectedDamageIndex];
    if (!card) return;

    setOnePlayerDeck((prev) => [...prev, card]);
    setDamageCards((prev) => prev.filter((_, index) => index !== selectedDamageIndex));
    setSelectedDamageIndex(null);
    setSelectedMoveSource(null);
    return;
  }

  if (selectedMoveSource === "trigger" && triggerCard) {
    setOnePlayerDeck((prev) => [...prev, triggerCard]);
    setTriggerCard(null);
    setSelectedMoveSource(null);
    return;
  }

if (selectedMoveSource === "order" && selectedOrderIndex !== null) {
  const card = orderCard[selectedOrderIndex];
  if (!card) return;

  setOnePlayerDeck((prev) => [...prev, card]);
  setOrderCard((prev) =>
    prev.filter((_, index) => index !== selectedOrderIndex)
  );
  setSelectedOrderIndex(null);
  setSelectedMoveSource(null);
  return;
}

if (selectedRZone === "frontLeft" && frontLeftRCard) {
  setOnePlayerDeck((prev) => [...prev, frontLeftRCard]);
  setFrontLeftRCard(null);
  setRestedZones((prev) => {
    const next = new Set(prev);
    next.delete("frontLeft");
    return next;
  });
  setSelectedRZone(null);
  return;
}

if (selectedRZone === "frontRight" && frontRightRCard) {
  setOnePlayerDeck((prev) => [...prev, frontRightRCard]);
  setFrontRightRCard(null);
  setRestedZones((prev) => {
    const next = new Set(prev);
    next.delete("frontRight");
    return next;
  });
  setSelectedRZone(null);
  return;
}

if (selectedRZone === "backLeft" && backLeftRCard) {
  setOnePlayerDeck((prev) => [...prev, backLeftRCard]);
  setBackLeftRCard(null);
  setRestedZones((prev) => {
    const next = new Set(prev);
    next.delete("backLeft");
    return next;
  });
  setSelectedRZone(null);
  return;
}

if (selectedRZone === "backCenter" && backCenterRCard) {
  setOnePlayerDeck((prev) => [...prev, backCenterRCard]);
  setBackCenterRCard(null);
  setRestedZones((prev) => {
    const next = new Set(prev);
    next.delete("backCenter");
    return next;
  });
  setSelectedRZone(null);
  return;
}

if (selectedRZone === "backRight" && backRightRCard) {
  setOnePlayerDeck((prev) => [...prev, backRightRCard]);
  setBackRightRCard(null);
  setRestedZones((prev) => {
    const next = new Set(prev);
    next.delete("backRight");
    return next;
  });
  setSelectedRZone(null);
  return;
}

  if (selectedHandCardIndex !== null) {
    const card = handCards[selectedHandCardIndex];
    if (!card) return;

    setOnePlayerDeck((prev) => [...prev, card]);
    setHandCards((prev) => prev.filter((_, index) => index !== selectedHandCardIndex));
    setSelectedHandCardIndex(null);
  }
}}
    disabled={onePlayerDeck.length === 0}
    className="px-2 py-1 text-xs [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:px-3 [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:text-base bg-blue-500 text-white rounded disabled:bg-gray-400"
  >
    山札下
  </button>

  <button
    onClick={() => setIsDeckTopRevealed((prev) => !prev)}
    disabled={onePlayerDeck.length === 0}
    className="px-2 py-1 text-xs [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:px-3 [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:text-base bg-blue-500 text-white rounded disabled:bg-gray-400"
  >
    公開
  </button>

<button
  onClick={() => {
  setDeckViewCount("");
  setIsDeckViewSelectOpen(true);
}}
  disabled={onePlayerDeck.length === 0}
  className="px-2 py-1 text-xs [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:px-3 [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:text-base bg-blue-500 text-white rounded disabled:bg-gray-400"
>
  見る
</button>
</div>

    <div className="flex flex-col items-center gap-2 -translate-x-2 [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:translate-x-0">
      <div>
        <span className="text-xs [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:text-lg">山札</span>
        <span className="text-[10px] [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:text-sm">({onePlayerDeck.length}枚)</span>
      </div>

      <div className="w-[55px] h-[80px] rounded overflow-hidden">
        {isDeckTopRevealed && onePlayerDeck.length > 0 ? (
          <img
            src={getCardImage(onePlayerDeck[0])}
            alt=""
            className="w-full h-full object-cover"
          />
        ) : (
          <img
            src="/images/vanguard-card-back.jpg"
            alt="山札"
            className="w-full h-full object-cover"
          />
        )}
      </div>

      <button
        onClick={drawCard}
        disabled={onePlayerDeck.length === 0}
        className="px-2 py-1 text-xs [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:px-3 [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:text-base bg-blue-500 text-white rounded disabled:bg-gray-400"
      >
        ドロー
      </button>
    </div>

    <button
      onClick={shuffleDeck}
      disabled={onePlayerDeck.length === 0}
      className="w-[28px] h-[75px] [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:w-[40px] [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:h-[105px] bg-blue-500 text-white rounded text-xs [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:text-base disabled:bg-gray-400 flex items-center justify-center -translate-x-2 [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:translate-x-0"
    >
      <span className="[writing-mode:vertical-rl]">シャッフル</span>
    </button>

  </div>
</div>

{/* 後列左R */}
<div
 className="absolute top-[52%] [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:top-[48%] left-[30%] flex flex-col items-center gap-2 cursor-pointer"
onClick={() => {
  if (selectedMoveSource === "bind") {
  selectMoveTarget("backLeft");
  return;
  }

 if (selectedMoveSource === "order") {
  setSelectedRZone("backLeft");
  selectMoveTarget("backLeft");
  setSelectedOrderIndex(null);
  setSelectedMoveSource(null);
  setSelectedMoveTarget(null);
  return;
}

if (selectedMoveSource === "damage") {
  setSelectedRZone("backLeft");
  selectMoveTarget("backLeft");
  setSelectedDamageIndex(null);
  setSelectedMoveSource(null);
  setSelectedMoveTarget(null);
  return;
}

if (selectedMoveSource === "vanguard") {
  const vCard =
    vanguardCard ??
    (rideGrade === 0 ? rideG0 :
     rideGrade === 1 ? rideG1 :
     rideGrade === 2 ? rideG2 :
     rideG3);

  if (!vCard) return;

  if (backLeftRCard) {
    const rCard = backLeftRCard;

    if (movedRideVanguard) {
      if (rideGrade === 0) {
        setRideG0(movedRideVanguard);
      } else if (rideGrade === 1) {
        setRideG1(movedRideVanguard);
      } else if (rideGrade === 2) {
        setRideG2(movedRideVanguard);
      } else {
        setRideG3(movedRideVanguard);
      }

      setVanguardCard(null);
      setBackLeftRCard(vCard);
      setMovedRideVanguard(null);
    } else if (vanguardCard) {
      const currentVCard = vanguardCard;
      setVanguardCard(rCard);
      setBackLeftRCard(currentVCard);
    } else {
      setMovedRideVanguard(vCard);
      setVanguardCard(rCard);
      setBackLeftRCard(vCard);

      if (rideGrade === 0) {
        setRideG0(null);
      } else if (rideGrade === 1) {
        setRideG1(null);
      } else if (rideGrade === 2) {
        setRideG2(null);
      } else {
        setRideG3(null);
      }
    }

    setRestedZones((prev) => {
      const next = new Set(prev);
      const vRested = prev.has("vanguard");
      const rRested = prev.has("backLeft");

      next.delete("vanguard");
      next.delete("backLeft");

      if (rRested) next.add("vanguard");
      if (vRested) next.add("backLeft");

      return next;
    });

    setSelectedMoveSource(null);
    setSelectedRZone(null);
    setSelectedMoveTarget(null);
    return;
  }

  setBackLeftRCard(vCard);

  if (vanguardCard) {
    setVanguardCard(null);
  } else {
    setMovedRideVanguard(vCard);

    if (rideGrade === 0) {
      setRideG0(null);
    } else if (rideGrade === 1) {
      setRideG1(null);
    } else if (rideGrade === 2) {
      setRideG2(null);
    } else {
      setRideG3(null);
    }
  }

  setRestedZones((prev) => {
    const next = new Set(prev);

    if (prev.has("vanguard")) {
      next.delete("vanguard");
      next.add("backLeft");
    }

    return next;
  });

  setSelectedMoveSource(null);
  setSelectedRZone(null);
  setSelectedMoveTarget(null);
  return;
}

if (selectedRZone === "backLeft" && selectedMoveSource !== "vanguard") {
  setSelectedRZone(null);
  setSelectedMoveSource(null);
  setSelectedMoveTarget(null);
  return;
}

if (selectedRZone === "backLeft") {
  const rCard = backLeftRCard;

  if (!rCard) return;

  const isRideLineV = vanguardCard === null && !movedRideVanguard;

  const vCard =
    vanguardCard ??
    (rideGrade === 0 ? rideG0 :
     rideGrade === 1 ? rideG1 :
     rideGrade === 2 ? rideG2 :
     rideG3);

  if (!vCard) return;

  if (movedRideVanguard) {
    if (rideGrade === 0) {
      setRideG0(movedRideVanguard);
    } else if (rideGrade === 1) {
      setRideG1(movedRideVanguard);
    } else if (rideGrade === 2) {
      setRideG2(movedRideVanguard);
    } else {
      setRideG3(movedRideVanguard);
    }

    setBackLeftRCard(vanguardCard);
    setVanguardCard(null);
    setMovedRideVanguard(null);

    setRestedZones((prev) => {
      const next = new Set(prev);
      const rRested = prev.has("backLeft");

      next.delete("backLeft");
      next.delete("vanguard");

      if (rRested) next.add("vanguard");

      return next;
    });

    setSelectedMoveSource(null);
    setSelectedRZone(null);
    setSelectedMoveTarget(null);
    return;
  }

  if (isRideLineV) {
    setMovedRideVanguard(vCard);
    setVanguardCard(rCard);
  } else {
    setVanguardCard(rCard);
  }

  setBackLeftRCard(vCard);

  setRestedZones((prev) => {
    const next = new Set(prev);
    const vRested = prev.has("vanguard");
    const rRested = prev.has("backLeft");

    next.delete("vanguard");
    next.delete("backLeft");

    if (rRested) next.add("vanguard");
    if (vRested) next.add("backLeft");

    return next;
  });

  setSelectedMoveSource(null);
  setSelectedRZone(null);
  setSelectedMoveTarget(null);
  return;
}

  if (selectedRZone && selectedRZone !== "backLeft") {
  selectMoveTarget("backLeft");
  return;
  }

if (backLeftRCard) {
  setSelectedMoveSource(null);
  setSelectedRZone((prev) =>
    prev === "backLeft" ? null : "backLeft"
  );
  return;
}
  if (selectedHandCardIndex === null) return;
  const card = handCards[selectedHandCardIndex];
  if (!card) return;

  setBackLeftRCard(card);
  setHandCards((prev) => prev.filter((_, index) => index !== selectedHandCardIndex));
  setSelectedHandCardIndex(null);
}}
>
<div className={`w-[55px] h-[80px] [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:w-[75px] [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:h-[105px] rounded relative ${!backLeftRCard ? "border-2 border-dashed border-gray-400 bg-white" : ""} ${selectedRZone === "backLeft" ? "ring-4 ring-blue-500" : ""}`}>
{backLeftRCard ? (
  <img
    src={faceDownCards.get(backLeftRCard) === "backLeft" ? "/images/vanguard-card-back.jpg" : getCardImage(backLeftRCard)}
    alt=""
    className={`w-full h-full object-cover ${
      restedZones.has("backLeft") ? "rotate-90" : ""
    }`}
  />
) : (
      <span className="flex w-full h-full items-center justify-center text-sm md:text-lg">
        R
      </span>
    )}
  </div>
</div>

{/* 後列中央R */}
<div
 className="absolute top-[52%] [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:top-[48%] left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 cursor-pointer"
onClick={() => {
  if (selectedMoveSource === "bind") {
    selectMoveTarget("backCenter");
    return;
  }

if (selectedMoveSource === "order") {
  setSelectedRZone("backCenter");
  selectMoveTarget("backCenter");
  setSelectedOrderIndex(null);
  setSelectedMoveSource(null);
  setSelectedMoveTarget(null);
  return;
}

if (selectedMoveSource === "damage") {
  setSelectedRZone("backCenter");
  selectMoveTarget("backCenter");
  setSelectedDamageIndex(null);
  setSelectedMoveSource(null);
  setSelectedMoveTarget(null);
  return;
}
if (selectedMoveSource === "vanguard") {
  const vCard =
    vanguardCard ??
    (rideGrade === 0 ? rideG0 :
     rideGrade === 1 ? rideG1 :
     rideGrade === 2 ? rideG2 :
     rideG3);

  if (!vCard) return;

  if (backCenterRCard) {
    const rCard = backCenterRCard;

    if (movedRideVanguard) {
      if (rideGrade === 0) {
        setRideG0(movedRideVanguard);
      } else if (rideGrade === 1) {
        setRideG1(movedRideVanguard);
      } else if (rideGrade === 2) {
        setRideG2(movedRideVanguard);
      } else {
        setRideG3(movedRideVanguard);
      }

      setVanguardCard(null);
      setBackCenterRCard(vCard);
      setMovedRideVanguard(null);
    } else if (vanguardCard) {
      const currentVCard = vanguardCard;
      setVanguardCard(rCard);
      setBackCenterRCard(currentVCard);
    } else {
      setMovedRideVanguard(vCard);
      setVanguardCard(rCard);
      setBackCenterRCard(vCard);

      if (rideGrade === 0) {
        setRideG0(null);
      } else if (rideGrade === 1) {
        setRideG1(null);
      } else if (rideGrade === 2) {
        setRideG2(null);
      } else {
        setRideG3(null);
      }
    }

    setRestedZones((prev) => {
      const next = new Set(prev);
      const vRested = prev.has("vanguard");
      const rRested = prev.has("backCenter");

      next.delete("vanguard");
      next.delete("backCenter");

      if (rRested) next.add("vanguard");
      if (vRested) next.add("backCenter");

      return next;
    });

    setSelectedMoveSource(null);
    setSelectedRZone(null);
    setSelectedMoveTarget(null);
    return;
  }

  setBackCenterRCard(vCard);

  if (vanguardCard) {
    setVanguardCard(null);
  } else {
    setMovedRideVanguard(vCard);

    if (rideGrade === 0) {
      setRideG0(null);
    } else if (rideGrade === 1) {
      setRideG1(null);
    } else if (rideGrade === 2) {
      setRideG2(null);
    } else {
      setRideG3(null);
    }
  }

  setRestedZones((prev) => {
    const next = new Set(prev);

    if (prev.has("vanguard")) {
      next.delete("vanguard");
      next.add("backCenter");
    }

    return next;
  });

  setSelectedMoveSource(null);
  setSelectedRZone(null);
  setSelectedMoveTarget(null);
  return;
}

  if (selectedRZone && selectedRZone !== "backCenter") {
  selectMoveTarget("backCenter");
  return;
}

if (backCenterRCard) {
  setSelectedMoveSource(null);
  setSelectedRZone((prev) =>
    prev === "backCenter" ? null : "backCenter"
  );
  return;
}

  if (selectedHandCardIndex === null) return;
  const card = handCards[selectedHandCardIndex];
  if (!card) return;

  setBackCenterRCard(card);
  setHandCards((prev) => prev.filter((_, index) => index !== selectedHandCardIndex));
  setSelectedHandCardIndex(null);
}}
>
<div className={`w-[55px] h-[80px] [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:w-[75px] [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:h-[105px] rounded relative ${
  !backCenterRCard ? "border-2 border-dashed border-gray-400 bg-white" : ""
} ${
  selectedRZone === "backCenter" ? "ring-4 ring-blue-500" : ""
}`}>
{backCenterRCard ? (
  <img
    src={faceDownCards.get(backCenterRCard) === "backCenter" ? "/images/vanguard-card-back.jpg" : getCardImage(backCenterRCard)}
    alt=""
    className={`w-full h-full object-cover ${
      restedZones.has("backCenter") ? "rotate-90" : ""
    }`}
  />
) : (
      <span className="flex w-full h-full items-center justify-center text-sm md:text-lg">
        R
      </span>
    )}
  </div>
</div>

{/* 後列右R */}
<div
className="absolute top-[52%] [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:top-[48%] right-[30%] flex flex-col items-center gap-2 cursor-pointer"
onClick={() => {
  if (selectedMoveSource === "bind") {
  selectMoveTarget("backRight");
  return;
  }

if (selectedMoveSource === "order") {
  setSelectedRZone("backRight");
  selectMoveTarget("backRight");
  setSelectedOrderIndex(null);
  setSelectedMoveSource(null);
  setSelectedMoveTarget(null);
  return;
}

if (selectedMoveSource === "damage") {
  setSelectedRZone("backRight");
  selectMoveTarget("backRight");
  setSelectedDamageIndex(null);
  setSelectedMoveSource(null);
  setSelectedMoveTarget(null);
  return;
}

if (selectedMoveSource === "vanguard") {
  const vCard =
    vanguardCard ??
    (rideGrade === 0 ? rideG0 :
     rideGrade === 1 ? rideG1 :
     rideGrade === 2 ? rideG2 :
     rideG3);

  if (!vCard) return;

  if (backRightRCard) {
    const rCard = backRightRCard;

    if (movedRideVanguard) {
      if (rideGrade === 0) {
        setRideG0(movedRideVanguard);
      } else if (rideGrade === 1) {
        setRideG1(movedRideVanguard);
      } else if (rideGrade === 2) {
        setRideG2(movedRideVanguard);
      } else {
        setRideG3(movedRideVanguard);
      }

      setVanguardCard(null);
      setBackRightRCard(vCard);
      setMovedRideVanguard(null);
    } else if (vanguardCard) {
      const currentVCard = vanguardCard;
      setVanguardCard(rCard);
      setBackRightRCard(currentVCard);
    } else {
      setMovedRideVanguard(vCard);
      setVanguardCard(rCard);
      setBackRightRCard(vCard);

      if (rideGrade === 0) {
        setRideG0(null);
      } else if (rideGrade === 1) {
        setRideG1(null);
      } else if (rideGrade === 2) {
        setRideG2(null);
      } else {
        setRideG3(null);
      }
    }

    setRestedZones((prev) => {
      const next = new Set(prev);
      const vRested = prev.has("vanguard");
      const rRested = prev.has("backRight");

      next.delete("vanguard");
      next.delete("backRight");

      if (rRested) next.add("vanguard");
      if (vRested) next.add("backRight");

      return next;
    });

    setSelectedMoveSource(null);
    setSelectedRZone(null);
    setSelectedMoveTarget(null);
    return;
  }

  setBackRightRCard(vCard);

  if (vanguardCard) {
    setVanguardCard(null);
  } else {
    setMovedRideVanguard(vCard);

    if (rideGrade === 0) {
      setRideG0(null);
    } else if (rideGrade === 1) {
      setRideG1(null);
    } else if (rideGrade === 2) {
      setRideG2(null);
    } else {
      setRideG3(null);
    }
  }

  setRestedZones((prev) => {
    const next = new Set(prev);

    if (prev.has("vanguard")) {
      next.delete("vanguard");
      next.add("backRight");
    }

    return next;
  });

  setSelectedMoveSource(null);
  setSelectedRZone(null);
  setSelectedMoveTarget(null);
  return;
}

  if (selectedRZone && selectedRZone !== "backRight") {
  selectMoveTarget("backRight");
  return;
 }

if (backRightRCard) {
  setSelectedMoveSource(null);
  setSelectedRZone((prev) =>
    prev === "backRight" ? null : "backRight"
  );
  return;
}

  if (selectedHandCardIndex === null) return;
  const card = handCards[selectedHandCardIndex];
  if (!card) return;

  setBackRightRCard(card);
  setHandCards((prev) => prev.filter((_, index) => index !== selectedHandCardIndex));
  setSelectedHandCardIndex(null);
}}
>
<div className={`w-[55px] h-[80px] [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:w-[75px] [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:h-[105px] rounded relative ${
  !backRightRCard ? "border-2 border-dashed border-gray-400 bg-white" : ""
} ${
  selectedRZone === "backRight" ? "ring-4 ring-blue-500" : ""
}`}>
{backRightRCard ? (
  <img
    src={faceDownCards.get(backRightRCard) === "backRight" ? "/images/vanguard-card-back.jpg" : getCardImage(backRightRCard)}
    alt=""
    className={`w-full h-full object-cover ${
      restedZones.has("backRight") ? "rotate-90" : ""
    }`}
  />
) : (
      <span className="flex w-full h-full items-center justify-center text-sm md:text-lg">
        R
      </span>
    )}
  </div>
</div>

{/* ドロップ */}
<div
  className="absolute top-[70%] [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:top-[75%] right-[5.5%] [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:right-[1%] z-20 flex items-center gap-3"
>
<div
onClick={() => {
  if (
  !selectedRZone &&
  selectedMoveSource !== "damage" &&
  selectedMoveSource !== "order" &&
  selectedMoveSource !== "trigger" &&
  selectedHandCardIndex === null
) {
  if (dropCards.length > 0) {
    setIsDropViewerOpen(true);
  }
  return;
}
  // R → ドロップ
if (selectedRZone) {
  selectMoveTarget("drop");
  return;
}

  // ダメージ → ドロップ
  if (selectedMoveSource === "damage") {
    selectMoveTarget("drop");
    return;
  }

  // オーダー → ドロップ
  if (selectedMoveSource === "order") {
  selectMoveTarget("drop");
  return;
}

  // トリガー → ドロップ
if (selectedMoveSource === "trigger") {
  selectMoveTarget("drop");
  return;
}

  // 手札 → ドロップ
  if (selectedHandCardIndex !== null) {
    selectMoveTarget("drop");
  }
}}
    className="flex items-center gap-3 cursor-pointer"
  >
    <div className="w-[55px] h-[80px] border-2 border-dashed border-gray-400 rounded bg-white overflow-hidden">
      {dropCards.length > 0 && (
        <img
          src={getCardImage(dropCards[dropCards.length - 1])}
          alt=""
          className="w-full h-full object-cover"
        />
      )}
    </div>

<span className="w-[28px] h-[95px] text-xs [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:w-[32px] [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:h-[110px] [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:text-lg [writing-mode:vertical-rl] bg-blue-500 text-white rounded flex items-center justify-center">
  ドロップ
</span>
  </div>
</div>

{isDropViewerOpen && (
  <div className="absolute inset-0 z-[100] bg-black/50 flex items-center justify-center p-4">
    <div className="bg-white rounded-lg p-4 w-[90%] max-w-[700px] max-h-[80%] overflow-y-auto">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg md:text-2xl font-bold">
          ドロップ（{dropCards.length}枚）
        </h3>

        <button
          onClick={() => setIsDropViewerOpen(false)}
          className="px-3 py-1 bg-gray-500 text-white rounded"
        >
          閉じる
        </button>
      </div>

      <div className="mt-4 grid grid-cols-7 gap-2">
        {dropCards.map((card, index) => (
          <div
  key={`${card.id}-${index}`}
onClick={() => {
  setSelectedDropIndex((prev) =>
    prev === index ? null : index
  );
  setSelectedMoveSource("drop");
}}
  className={`w-[55px] h-[80px] rounded overflow-hidden cursor-pointer ${
    selectedDropIndex === index
      ? "ring-4 ring-blue-500"
      : ""
  }`}
>
            <img
              src={getCardImage(card)}
              alt=""
              className="w-full h-full object-cover"
            />
          </div>
        ))}
      </div>
      {selectedDropIndex !== null && (
  <div className="mt-4 flex flex-wrap gap-2 justify-center">
    <button
      onClick={() => selectMoveTarget("hand")}
      className={`px-2 py-1.5 text-xs md:text-base rounded text-white ${
        selectedMoveTarget === "hand"
          ? "bg-green-600"
          : "bg-blue-500"
      }`}
    >
      手札
    </button>

    <button
      onClick={() => selectMoveTarget("damage")}
     className={`px-2 py-1.5 text-xs md:text-base rounded text-white ${
        selectedMoveTarget === "damage"
          ? "bg-green-600"
          : "bg-blue-500"
      }`}
    >
      ダメージ
    </button>

    <button
      onClick={() => selectMoveTarget("order")}
      className={`px-2 py-1.5 text-xs md:text-base rounded text-white ${
        selectedMoveTarget === "order"
          ? "bg-green-600"
          : "bg-blue-500"
      }`}
    >
      オーダー
    </button>

    <button
  onClick={() => selectMoveTarget("trigger")}
 className={`px-2 py-1.5 text-xs md:text-base rounded text-white ${
    selectedMoveTarget === "trigger"
      ? "bg-green-600"
      : "bg-blue-500"
  }`}
>
  トリガー
</button>

    <button
      onClick={() => selectMoveTarget("deckTop")}
     className={`px-2 py-1.5 text-xs md:text-base rounded text-white ${
        selectedMoveTarget === "deckTop"
          ? "bg-green-600"
          : "bg-blue-500"
      }`}
    >
      山札上
    </button>

    <button
      onClick={() => selectMoveTarget("deckBottom")}
     className={`px-2 py-1.5 text-xs md:text-base rounded text-white ${
        selectedMoveTarget === "deckBottom"
          ? "bg-green-600"
          : "bg-blue-500"
      }`}
    >
      山札下
    </button>

    <button
      onClick={() => selectMoveTarget("bind")}
      className={`px-2 py-1.5 text-xs md:text-base rounded text-white ${
        selectedMoveTarget === "bind"
          ? "bg-green-600"
          : "bg-blue-500"
      }`}
    >
      バインド
    </button>

    <button
  onClick={() => selectMoveTarget("excluded")}
  disabled={selectedDropIndex === null}
  className="w-[65px] h-[42px] px-1 py-1 text-xs md:text-base bg-blue-500 text-white rounded disabled:bg-gray-400 whitespace-nowrap"
>
  除外
</button>

    <button
  onClick={() => {
    if (selectedDropIndex === null) return;

    const card = dropCards[selectedDropIndex];
    if (!card) return;

    setSoulCards((prev) => [...prev, card]);

    setDropCards((prev) =>
      prev.filter((_, index) => index !== selectedDropIndex)
    );

    setSelectedDropIndex(null);
  }}
  disabled={selectedDropIndex === null}
  className="px-2 py-1.5 text-xs md:text-base bg-blue-500 text-white rounded disabled:bg-gray-400"
>
  ソウル
</button>

<button
  onClick={() => selectMoveTarget("vanguard")}
className={`px-2 py-1.5 text-xs md:text-base rounded text-white ${
    selectedMoveTarget === "vanguard"
      ? "bg-green-600"
      : "bg-blue-500"
  }`}
>
  V
</button>

<button
  onClick={() => selectMoveTarget("frontLeft")}
 className={`px-2 py-1.5 text-xs md:text-base rounded text-white ${
    selectedMoveTarget === "frontLeft"
      ? "bg-green-600"
      : "bg-blue-500"
  }`}
>
  左前
</button>

<button
  onClick={() => selectMoveTarget("frontRight")}
 className={`px-2 py-1.5 text-xs md:text-base rounded text-white ${
    selectedMoveTarget === "frontRight"
      ? "bg-green-600"
      : "bg-blue-500"
  }`}
>
  右前
</button>

<button
  onClick={() => selectMoveTarget("backLeft")}
 className={`px-2 py-1.5 text-xs md:text-base rounded text-white ${
    selectedMoveTarget === "backLeft"
      ? "bg-green-600"
      : "bg-blue-500"
  }`}
>
  左後
</button>

<button
  onClick={() => selectMoveTarget("backCenter")}
className={`px-2 py-1.5 text-xs md:text-base rounded text-white ${
    selectedMoveTarget === "backCenter"
      ? "bg-green-600"
      : "bg-blue-500"
  }`}
>
  中央後列
</button>

<button
  onClick={() => selectMoveTarget("backRight")}
 className={`px-2 py-1.5 text-xs md:text-base rounded text-white ${
    selectedMoveTarget === "backRight"
      ? "bg-green-600"
      : "bg-blue-500"
  }`}
>
  右後
</button>
</div>
)}
</div>
</div>
)}

{isExcludedViewerOpen && (
  <div className="absolute inset-0 z-[100] bg-black/50 flex items-center justify-center p-4">
    <div className="bg-white rounded-lg p-4 w-[90%] max-w-[700px] max-h-[80%] overflow-y-auto">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg md:text-2xl font-bold">
          除外（{excludedCards.length}枚）
        </h3>

        <button
          onClick={() => setIsExcludedViewerOpen(false)}
          className="px-3 py-1 bg-gray-500 text-white rounded"
        >
          閉じる
        </button>
      </div>

      <div className="mt-4 grid grid-cols-7 gap-2">
        {excludedCards.map((card, index) => (
          <div
            key={`${card.id}-${index}`}
            className="w-[55px] h-[80px] md:w-[75px] md:h-[105px] rounded overflow-hidden"
          >
            <img
              src={getCardImage(card)}
              alt=""
              className="w-full h-full object-cover"
            />
          </div>
        ))}
      </div>
    </div>
  </div>
)}
{/* バインド表示 */}
{isBindViewerOpen && (
  <div className="absolute inset-0 z-[100] bg-black/50 flex items-center justify-center p-4">
    <div className="bg-white rounded-lg p-4 w-[90%] max-w-[700px] max-h-[80%] overflow-y-auto">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm md:text-2xl font-bold">
バインド（{bindCards.length}枚）
        </h3>

<button
onClick={() => {
  setIsBindViewerOpen(false);
  setSelectedBindIndex(null);
  setSelectedBindZone(null);
}}
 className="px-3 py-1 bg-gray-500 text-white rounded">
閉じる
</button>
      </div>

<div className="mt-4 flex gap-2 overflow-x-auto">
  {bindCards.map((card, index) => (
    <div
      key={`bind-${card.id}-${index}`}
      onClick={() => {
        setSelectedBindIndex((prev) =>
          selectedBindZone === "normal" && prev === index
            ? null
            : index
        );
        setSelectedBindZone("normal");
        setSelectedMoveSource("bind");
      }}
className={`relative w-[55px] h-[80px] flex-shrink-0 rounded cursor-pointer ${
  selectedBindZone === "normal" && selectedBindIndex === index
    ? "border-4 border-blue-500"
    : ""
}`}
    >
<img
  src={getCardImage(card)}
  alt=""
  className="w-full h-full object-cover rounded"
/>
    </div>
  ))}
</div>
<div className="mt-4">
  <div className="text-sm md:text-base font-bold mb-2">
    裏バインド（{bindFaceDownCards.length}枚）
  </div>

  <div className="flex gap-2 overflow-x-auto">
    {bindFaceDownCards.map((card, index) => (
      <div
        key={`bind-face-down-${card.id}-${index}`}
        onClick={() => {
          setSelectedBindIndex((prev) =>
            selectedBindZone === "faceDown" && prev === index
              ? null
              : index
          );
          setSelectedBindZone("faceDown");
          setSelectedMoveSource("bind");
        }}
className={`relative w-[55px] h-[80px] flex-shrink-0 rounded cursor-pointer ${
  selectedBindZone === "faceDown" && selectedBindIndex === index
    ? "border-4 border-blue-500"
    : ""
}`}
      >
<img
  src={getCardImage(card)}
  alt=""
  className="w-full h-full object-cover"
/>
      </div>
    ))}
  </div>
</div>
{selectedBindIndex !== null && (
  <div className="mt-4 flex flex-wrap gap-2 justify-center">
    <button
      onClick={() => selectMoveTarget("hand")}
      className={`px-2 py-1.5 text-xs md:text-base rounded text-white ${
        selectedMoveTarget === "hand" ? "bg-green-600" : "bg-blue-500"
      }`}
    >
      手札
    </button>

    <button
      onClick={() => selectMoveTarget("damage")}
      className={`px-2 py-1.5 text-xs md:text-base rounded text-white ${
        selectedMoveTarget === "damage" ? "bg-green-600" : "bg-blue-500"
      }`}
    >
      ダメージ
    </button>

    <button
      onClick={() => selectMoveTarget("order")}
      className={`px-2 py-1.5 text-xs md:text-base rounded text-white ${
        selectedMoveTarget === "order" ? "bg-green-600" : "bg-blue-500"
      }`}
    >
      オーダー
    </button>

    <button
      onClick={() => selectMoveTarget("trigger")}
      className={`px-2 py-1.5 text-xs md:text-base rounded text-white ${
        selectedMoveTarget === "trigger" ? "bg-green-600" : "bg-blue-500"
      }`}
    >
      トリガー
    </button>

    <button
      onClick={() => selectMoveTarget("deckTop")}
      className={`px-2 py-1.5 text-xs md:text-base rounded text-white ${
        selectedMoveTarget === "deckTop" ? "bg-green-600" : "bg-blue-500"
      }`}
    >
      山札上
    </button>

    <button
      onClick={() => selectMoveTarget("deckBottom")}
      className={`px-2 py-1.5 text-xs md:text-base rounded text-white ${
        selectedMoveTarget === "deckBottom" ? "bg-green-600" : "bg-blue-500"
      }`}
    >
      山札下
    </button>

    <button
      onClick={() => selectMoveTarget("drop")}
      className={`px-2 py-1.5 text-xs md:text-base rounded text-white ${
        selectedMoveTarget === "drop" ? "bg-green-600" : "bg-blue-500"
      }`}
    >
      ドロップ
    </button>

    <button
      onClick={() => {
        if (selectedBindIndex === null) return;

        const card = bindCards[selectedBindIndex];
        if (!card) return;

        setSoulCards((prev) => [...prev, card]);

        setBindCards((prev) =>
          prev.filter((_, index) => index !== selectedBindIndex)
        );

        setSelectedBindIndex(null);
      }}
      disabled={selectedBindIndex === null}
      className="px-2 py-1.5 text-xs md:text-base bg-blue-500 text-white rounded disabled:bg-gray-400"
    >
      ソウル
    </button>

    <button
      onClick={() => selectMoveTarget("vanguard")}
      className={`px-2 py-1.5 text-xs md:text-base rounded text-white ${
        selectedMoveTarget === "vanguard" ? "bg-green-600" : "bg-blue-500"
      }`}
    >
      V
    </button>

    <button
      onClick={() => selectMoveTarget("frontLeft")}
      className={`px-2 py-1.5 text-xs md:text-base rounded text-white ${
        selectedMoveTarget === "frontLeft" ? "bg-green-600" : "bg-blue-500"
      }`}
    >
      左前
    </button>

    <button
      onClick={() => selectMoveTarget("frontRight")}
      className={`px-2 py-1.5 text-xs md:text-base rounded text-white ${
        selectedMoveTarget === "frontRight" ? "bg-green-600" : "bg-blue-500"
      }`}
    >
      右前
    </button>

    <button
      onClick={() => selectMoveTarget("backLeft")}
      className={`px-2 py-1.5 text-xs md:text-base rounded text-white ${
        selectedMoveTarget === "backLeft" ? "bg-green-600" : "bg-blue-500"
      }`}
    >
      左後
    </button>

    <button
      onClick={() => selectMoveTarget("backCenter")}
      className={`px-2 py-1.5 text-xs md:text-base rounded text-white ${
        selectedMoveTarget === "backCenter" ? "bg-green-600" : "bg-blue-500"
      }`}
    >
      中央後列
    </button>

    <button
      onClick={() => selectMoveTarget("backRight")}
      className={`px-2 py-1.5 text-xs md:text-base rounded text-white ${
        selectedMoveTarget === "backRight" ? "bg-green-600" : "bg-blue-500"
      }`}
    >
      右後
    </button>
    {selectedBindZone === "normal" && (
  <button
    onClick={() => {
      if (selectedBindIndex === null) return;

      const card = bindCards[selectedBindIndex];
      if (!card) return;

      setBindFaceDownCards((prev) => [...prev, card]);

      setBindCards((prev) =>
        prev.filter((_, index) => index !== selectedBindIndex)
      );

      setSelectedBindIndex(null);
      setSelectedBindZone(null);
      setSelectedMoveSource(null);
      setSelectedMoveTarget(null);
    }}
    className="px-2 py-1.5 text-xs md:text-base rounded text-white bg-blue-500"
  >
    裏
  </button>
)}
{selectedBindZone === "faceDown" && (
  <button
    onClick={() => {
      if (selectedBindIndex === null) return;

      const card = bindFaceDownCards[selectedBindIndex];
      if (!card) return;

      setBindCards((prev) => [...prev, card]);

      setBindFaceDownCards((prev) =>
        prev.filter((_, index) => index !== selectedBindIndex)
      );

      setSelectedBindIndex(null);
      setSelectedBindZone(null);
      setSelectedMoveSource(null);
      setSelectedMoveTarget(null);
    }}
    className="px-2 py-1.5 text-xs md:text-base rounded text-white bg-blue-500"
  >
    表
  </button>
)}
</div>
)}
</div>
</div>
)}

{/* 手札 */}
<div className="absolute bottom-[3%] left-[5%] right-[5%] flex justify-center">
  <div className="flex items-end gap-1 overflow-x-auto overflow-y-hidden w-[500px] max-w-[calc(100vw-40px)] px-1 py-2">
    <button
  onClick={() => {
  if (!selectedRZone && selectedMoveSource !== "damage" && selectedMoveSource !== "bind" && selectedMoveSource !== "trigger" && selectedMoveSource !== "order" && selectedMoveSource !== "vanguard") return;

  if (selectedMoveSource === "damage") {
    selectMoveTarget("hand");
    return;
  }

if (selectedMoveSource === "vanguard") {
  const card =
    vanguardCard ??
    (rideGrade === 0 ? rideG0 :
     rideGrade === 1 ? rideG1 :
     rideGrade === 2 ? rideG2 :
     rideG3);

  if (!card) return;

  setHandCards((prev) => [card, ...prev]);

  if (vanguardCard) {
    setVanguardCard(null);
  } else {
    if (rideGrade === 0) setRideG0(null);
    else if (rideGrade === 1) setRideG1(null);
    else if (rideGrade === 2) setRideG2(null);
    else setRideG3(null);
  }

  setMovedRideVanguard(null);

  setRestedZones((prev) => {
    const next = new Set(prev);
    next.delete("vanguard");
    return next;
  });

  setSelectedMoveSource(null);
  setSelectedRZone(null);
  setSelectedMoveTarget(null);
  return;
}

  if (selectedMoveSource === "bind") {
    selectMoveTarget("hand");
    return;
  }

  if (selectedMoveSource === "order") {
  selectMoveTarget("hand");
  return;
}

  if (selectedMoveSource === "trigger") {
  selectMoveTarget("hand");
  return;
}

if (selectedRZone === "frontLeft" && frontLeftRCard) {
  setHandCards((prev) => [frontLeftRCard, ...prev]);
  setFaceDownCards((prev) => {
  const next = new Map(prev);
  next.delete(frontLeftRCard);
  return next;
});
  setFrontLeftRCard(null);
  setRestedZones((prev) => {
    const next = new Set(prev);
    next.delete("frontLeft");
    return next;
  });
}

if (selectedRZone === "frontRight" && frontRightRCard) {
  setHandCards((prev) => [frontRightRCard, ...prev]);

  setFaceDownCards((prev) => {
    const next = new Map(prev);
    next.delete(frontRightRCard);
    return next;
  });

  setFrontRightRCard(null);
  setRestedZones((prev) => {
    const next = new Set(prev);
    next.delete("frontRight");
    return next;
  });
}

if (selectedRZone === "backLeft" && backLeftRCard) {
  setHandCards((prev) => [backLeftRCard, ...prev]);

  setFaceDownCards((prev) => {
    const next = new Map(prev);
    next.delete(backLeftRCard);
    return next;
  });

  setBackLeftRCard(null);
  setRestedZones((prev) => {
    const next = new Set(prev);
    next.delete("backLeft");
    return next;
  });
}

if (selectedRZone === "backCenter" && backCenterRCard) {
  setHandCards((prev) => [backCenterRCard, ...prev]);

  setFaceDownCards((prev) => {
    const next = new Map(prev);
    next.delete(backCenterRCard);
    return next;
  });

  setBackCenterRCard(null);
  setRestedZones((prev) => {
    const next = new Set(prev);
    next.delete("backCenter");
    return next;
  });
}

if (selectedRZone === "backRight" && backRightRCard) {
  setHandCards((prev) => [backRightRCard, ...prev]);

  setFaceDownCards((prev) => {
    const next = new Map(prev);
    next.delete(backRightRCard);
    return next;
  });

  setBackRightRCard(null);
  setRestedZones((prev) => {
    const next = new Set(prev);
    next.delete("backRight");
    return next;
  });
}

  setSelectedRZone(null);
}}

className="w-[50px] h-[73px] [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:w-[75px] [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:h-[105px] bg-blue-500 text-white rounded text-sm md:text-base flex items-center justify-center"
>
  手札
</button>
    {handCards.map((card, index) => (
<div
  key={`${card.id}-${index}`}
  id="hand-card"
  onClick={() => {
  if (selectedHandCardIndex === index) {
    clearCardSelections();
    return;
  }
  clearCardSelections();
  setSelectedHandCardIndex(index);
}}
  className={`w-[50px] h-[73px] [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:w-[75px] [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:h-[105px] rounded overflow-hidden shrink-0 cursor-pointer ${
          selectedHandCardIndex === index
            ? "ring-4 ring-blue-500"
            : ""
        }`}
      >
        <img
          src={getCardImage(card)}
          alt=""
          className="w-full h-full object-cover"
        />
      </div>
    ))}
  </div>
</div>
</div>

{isDeckViewSelectOpen && (
  <div className="fixed inset-0 z-[10000] bg-black/60 flex items-center justify-center p-4">
    <div className="bg-white rounded-lg p-6 w-full max-w-sm">
      <div className="font-bold text-lg mb-4 text-center">
        山札を見る
      </div>

      <div className="flex items-center justify-center gap-2 mb-4">
        <input
          type="number"
          min="1"
          max={onePlayerDeck.length}
          value={deckViewCount}
          onChange={(e) => setDeckViewCount(e.target.value)}
          className="w-20 px-2 py-2 border rounded text-center"
          placeholder="枚数"
        />

        <button
          onClick={() => {
            const count = Number(deckViewCount);

            if (!count || count < 1 || count > onePlayerDeck.length) return;

            setIsDeckViewSelectOpen(false);
            setIsDeckViewerOpen(true);
          }}
          className="px-4 py-2 bg-blue-500 text-white rounded"
        >
          枚
        </button>
      </div>

      <button
        onClick={() => {
          setDeckViewCount(String(onePlayerDeck.length));
          setIsDeckViewSelectOpen(false);
          setIsDeckViewerOpen(true);
        }}
        className="w-full px-4 py-2 bg-blue-500 text-white rounded"
      >
        全て
      </button>

      <button
        onClick={() => {
          setDeckViewCount("");
          setIsDeckViewSelectOpen(false);
        }}
        className="w-full mt-2 px-4 py-2 bg-gray-500 text-white rounded"
      >
        キャンセル
      </button>
    </div>
  </div>
)}

{isSoulViewerOpen && (
  <div className="fixed inset-0 z-[10000] bg-black/60 flex items-center justify-center p-4">
    <div className="bg-white rounded-lg p-4 w-full max-w-3xl max-h-[80vh] overflow-y-auto">
      <div className="flex items-center justify-between mb-4">
<div className="font-bold text-lg whitespace-nowrap">
  ソウル（{soulCards.length}枚）
</div>

       
<div className="grid grid-cols-7 gap-2 mt-2">
<button
  onClick={() => {
    if (selectedSoulIndex === null) return;

    const card = soulCards[selectedSoulIndex];
    if (!card) return;

    setHandCards((prev) => [card, ...prev]);

    setSoulCards((prev) =>
      prev.filter((_, index) => index !== selectedSoulIndex)
    );

    setSelectedSoulIndex(null);
  }}
  disabled={selectedSoulIndex === null}
  className="px-2 py-1 bg-blue-500 text-white rounded text-sm whitespace-nowrap disabled:bg-gray-400"
>
  手札
</button>

<button
  onClick={() => {
    if (selectedSoulIndex === null) return;

    const card = soulCards[selectedSoulIndex];
    if (!card) return;

    setBindCards((prev) => [...prev, card]);

    setSoulCards((prev) =>
      prev.filter((_, index) => index !== selectedSoulIndex)
    );

    setSelectedSoulIndex(null);
  }}
  disabled={selectedSoulIndex === null}
  className="px-2 py-1 bg-blue-500 text-white rounded text-sm whitespace-nowrap disabled:bg-gray-400"
>
  バインド
</button>

<button
  onClick={() => {
    if (selectedSoulIndex === null) return;

    const card = soulCards[selectedSoulIndex];
    if (!card) return;

    setDamageCards((prev) => [...prev, card]);

    setSoulCards((prev) =>
      prev.filter((_, index) => index !== selectedSoulIndex)
    );

    setSelectedSoulIndex(null);
  }}
  disabled={selectedSoulIndex === null}
  className="px-2 py-1 bg-blue-500 text-white rounded text-sm whitespace-nowrap disabled:bg-gray-400"
>
  ダメージ
</button>

<button
  onClick={() => {
    if (selectedSoulIndex === null) return;

    const card = soulCards[selectedSoulIndex];
    if (!card) return;

    setDropCards((prev) => [...prev, card]);

    setSoulCards((prev) =>
      prev.filter((_, index) => index !== selectedSoulIndex)
    );

    setSelectedSoulIndex(null);
  }}
  disabled={selectedSoulIndex === null}
  className="px-2 py-1 bg-blue-500 text-white rounded text-sm whitespace-nowrap disabled:bg-gray-400"
>
  ドロップ
</button>

<button
  onClick={() => {
    if (selectedSoulIndex === null) return;

    const card = soulCards[selectedSoulIndex];
    if (!card) return;

    setOrderCard((prev) => [...prev, card]);

    setSoulCards((prev) =>
      prev.filter((_, index) => index !== selectedSoulIndex)
    );

    setSelectedSoulIndex(null);
  }}
  disabled={selectedSoulIndex === null}
  className="px-2 py-1 bg-blue-500 text-white rounded text-sm whitespace-nowrap disabled:bg-gray-400"
>
  オーダー
</button>

<button
  onClick={() => {
    if (selectedSoulIndex === null) return;

    const card = soulCards[selectedSoulIndex];
    if (!card) return;

    setOnePlayerDeck((prev) => [card, ...prev]);

    setSoulCards((prev) =>
      prev.filter((_, index) => index !== selectedSoulIndex)
    );

    setSelectedSoulIndex(null);
  }}
  disabled={selectedSoulIndex === null}
  className="px-2 py-1 bg-blue-500 text-white rounded text-sm whitespace-nowrap disabled:bg-gray-400"
>
  山札上
</button>

<button
  onClick={() => {
    if (selectedSoulIndex === null) return;

    const card = soulCards[selectedSoulIndex];
    if (!card) return;

    setOnePlayerDeck((prev) => [...prev, card]);

    setSoulCards((prev) =>
      prev.filter((_, index) => index !== selectedSoulIndex)
    );

    setSelectedSoulIndex(null);
  }}
  disabled={selectedSoulIndex === null}
  className="px-2 py-1 bg-blue-500 text-white rounded text-sm whitespace-nowrap disabled:bg-gray-400"
>
  山札下
</button>

<button
  onClick={() => {
    if (selectedSoulIndex === null) return;

    const card = soulCards[selectedSoulIndex];
    if (!card) return;

    if (vanguardCard) {
      setSoulCards((prev) => [...prev, vanguardCard]);
    }

    setVanguardCard(card);

    setSoulCards((prev) =>
      prev.filter((_, index) => index !== selectedSoulIndex)
    );

    setSelectedSoulIndex(null);
  }}
  disabled={selectedSoulIndex === null}
  className="px-2 py-1 bg-blue-500 text-white rounded text-sm whitespace-nowrap disabled:bg-gray-400"
>
  V
</button>

<button
  onClick={() => {
    if (selectedSoulIndex === null) return;

    const card = soulCards[selectedSoulIndex];
    if (!card) return;

    if (frontLeftRCard) {
      setSoulCards((prev) => [...prev, frontLeftRCard]);
    }

    setFrontLeftRCard(card);

    setSoulCards((prev) =>
      prev.filter((_, index) => index !== selectedSoulIndex)
    );

    setSelectedSoulIndex(null);
  }}
  disabled={selectedSoulIndex === null}
  className="px-2 py-1 bg-blue-500 text-white rounded text-sm whitespace-nowrap disabled:bg-gray-400"
>
  左前
</button>

<button
  onClick={() => {
    if (selectedSoulIndex === null) return;

    const card = soulCards[selectedSoulIndex];
    if (!card) return;

    if (frontRightRCard) {
      setSoulCards((prev) => [...prev, frontRightRCard]);
    }

    setFrontRightRCard(card);

    setSoulCards((prev) =>
      prev.filter((_, index) => index !== selectedSoulIndex)
    );

    setSelectedSoulIndex(null);
  }}
  disabled={selectedSoulIndex === null}
  className="px-2 py-1 bg-blue-500 text-white rounded text-sm whitespace-nowrap disabled:bg-gray-400"
>
  右前
</button>

<button
  onClick={() => {
    if (selectedSoulIndex === null) return;

    const card = soulCards[selectedSoulIndex];
    if (!card) return;

    if (backLeftRCard) {
      setSoulCards((prev) => [...prev, backLeftRCard]);
    }

    setBackLeftRCard(card);

    setSoulCards((prev) =>
      prev.filter((_, index) => index !== selectedSoulIndex)
    );

    setSelectedSoulIndex(null);
  }}
  disabled={selectedSoulIndex === null}
  className="px-2 py-1 bg-blue-500 text-white rounded text-sm whitespace-nowrap disabled:bg-gray-400"
>
  左後
</button>

<button
  onClick={() => {
    if (selectedSoulIndex === null) return;

    const card = soulCards[selectedSoulIndex];
    if (!card) return;

    if (backCenterRCard) {
      setSoulCards((prev) => [...prev, backCenterRCard]);
    }

    setBackCenterRCard(card);

    setSoulCards((prev) =>
      prev.filter((_, index) => index !== selectedSoulIndex)
    );

    setSelectedSoulIndex(null);
  }}
  disabled={selectedSoulIndex === null}
  className="px-2 py-1 bg-blue-500 text-white rounded text-sm whitespace-nowrap disabled:bg-gray-400"
>
  中央後列
</button>

<button
  onClick={() => {
    if (selectedSoulIndex === null) return;

    const card = soulCards[selectedSoulIndex];
    if (!card) return;

    if (backRightRCard) {
      setSoulCards((prev) => [...prev, backRightRCard]);
    }

    setBackRightRCard(card);

    setSoulCards((prev) =>
      prev.filter((_, index) => index !== selectedSoulIndex)
    );

    setSelectedSoulIndex(null);
  }}
  disabled={selectedSoulIndex === null}
  className="px-2 py-1 bg-blue-500 text-white rounded text-sm whitespace-nowrap disabled:bg-gray-400"
>
  右後
</button>

 <button
  onClick={() => {
  setIsSoulViewerOpen(false);
  setSelectedSoulIndex(null);
  }}
  className="px-2 py-1 bg-blue-500 text-white rounded text-sm whitespace-nowrap disabled:bg-gray-400"
  >
  閉じる
</button>
</div>
      </div>

      <div className="grid grid-cols-5 md:grid-cols-8 gap-2">
        {soulCards.map((card, index) => (
          <div
            key={`${card.id}-${index}`}
            onClick={() =>
              setSelectedSoulIndex((prev) =>
                prev === index ? null : index
              )
            }
            className={`rounded overflow-hidden cursor-pointer ${
              selectedSoulIndex === index
                ? "ring-4 ring-blue-500"
                : ""
            }`}
          >
            <img
              src={getCardImage(card)}
              alt=""
              className="w-full aspect-[7/10] object-cover"
            />
          </div>
        ))}
      </div>
    </div>
  </div>
)}

{isDeckViewerOpen && (
  <div className="fixed inset-0 z-[10000] bg-black/60 flex items-center justify-center p-4 landscape:p-2">
    <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col landscape:max-w-none landscape:w-full landscape:h-full landscape:max-h-none landscape:rounded-none">
     <div className="flex items-start gap-2 p-3 border-b">
        <div className="font-bold text-lg">
          山札 ({onePlayerDeck.length}枚)
        </div>

<div className="flex flex-wrap items-center gap-2 flex-1">
<button
  onClick={() => {
    if (selectedDeckCardIndex === null) return;

    const card = onePlayerDeck[selectedDeckCardIndex];
    if (!card) return;

    setHandCards((prev) => [card, ...prev]);
    setOnePlayerDeck((prev) =>
      prev.filter((_, index) => index !== selectedDeckCardIndex)
    );

    setSelectedDeckCardIndex(null);
  }}
  disabled={selectedDeckCardIndex === null}
  className="w-[65px] h-[42px] px-1 py-1 text-xs md:text-base bg-blue-500 text-white rounded disabled:bg-gray-400 whitespace-nowrap"
>
  手札
</button>

<button
  onClick={() => {
    if (selectedDeckCardIndex === null) return;

    const card = onePlayerDeck[selectedDeckCardIndex];
    if (!card) return;

    setDamageCards((prev) => [...prev, card]);
    setOnePlayerDeck((prev) =>
      prev.filter((_, index) => index !== selectedDeckCardIndex)
    );

    setSelectedDeckCardIndex(null);
  }}
  disabled={selectedDeckCardIndex === null}
  className="w-[65px] h-[42px] px-1 py-1 text-xs md:text-base bg-blue-500 text-white rounded disabled:bg-gray-400 whitespace-nowrap"
>
  ダメージ
</button>

<button
  onClick={() => {
    if (selectedDeckCardIndex === null) return;

    const card = onePlayerDeck[selectedDeckCardIndex];
    if (!card) return;

    setOrderCard((prev) => [...prev, card]);
    setOnePlayerDeck((prev) =>
      prev.filter((_, index) => index !== selectedDeckCardIndex)
    );

    setSelectedDeckCardIndex(null);
  }}
  disabled={selectedDeckCardIndex === null}
  className="w-[65px] h-[42px] px-1 py-1 text-xs md:text-base bg-blue-500 text-white rounded disabled:bg-gray-400 whitespace-nowrap"
>
  オーダー
</button>

<button
  onClick={() => {
    if (selectedDeckCardIndex === null) return;

    const card = onePlayerDeck[selectedDeckCardIndex];
    if (!card) return;

    setBindCards((prev) => [...prev, card]);
    setOnePlayerDeck((prev) =>
      prev.filter((_, index) => index !== selectedDeckCardIndex)
    );

    setSelectedDeckCardIndex(null);
  }}
  disabled={selectedDeckCardIndex === null}
  className="w-[65px] h-[42px] px-1 py-1 text-xs md:text-base bg-blue-500 text-white rounded disabled:bg-gray-400 whitespace-nowrap"
>
  バインド
</button>

<button
  onClick={() => {
    if (selectedDeckCardIndex === null) return;

    const card = onePlayerDeck[selectedDeckCardIndex];
    if (!card) return;

    setSoulCards((prev) => [...prev, card]);

    setOnePlayerDeck((prev) =>
      prev.filter((_, index) => index !== selectedDeckCardIndex)
    );

    setSelectedDeckCardIndex(null);
  }}
  disabled={selectedDeckCardIndex === null}
  className="w-[65px] h-[42px] px-1 py-1 text-xs md:text-base bg-blue-500 text-white rounded disabled:bg-gray-400 whitespace-nowrap"
>
  ソウル
</button>

<button
  onClick={() => selectMoveTarget("trigger")}
  disabled={selectedDeckCardIndex === null}
 className="w-[65px] h-[42px] px-1 py-1 text-xs md:text-base bg-blue-500 text-white rounded disabled:bg-gray-400 whitespace-nowrap"
>
  トリガー
</button>

<button
  onClick={() => selectMoveTarget("deckTop")}
  disabled={selectedDeckCardIndex === null}
  className="w-[65px] h-[42px] px-1 py-1 text-xs md:text-base bg-blue-500 text-white rounded disabled:bg-gray-400 whitespace-nowrap"
>
  山札上
</button>

<button
  onClick={() => selectMoveTarget("deckBottom")}
  disabled={selectedDeckCardIndex === null}
  className="w-[65px] h-[42px] px-1 py-1 text-xs md:text-base bg-blue-500 text-white rounded disabled:bg-gray-400 whitespace-nowrap"
>
  山札下
</button>

<button
  onClick={() => selectMoveTarget("excluded")}
  disabled={selectedDeckCardIndex === null}
  className="w-[65px] h-[42px] px-1 py-1 text-xs md:text-base bg-blue-500 text-white rounded disabled:bg-gray-400 whitespace-nowrap"
>
  除外
</button>

<button
  onClick={() => selectMoveTarget("vanguard")}
  disabled={selectedDeckCardIndex === null}
  className="w-[65px] h-[42px] px-1 py-1 text-xs md:text-base bg-blue-500 text-white rounded disabled:bg-gray-400 whitespace-nowrap"
>
  V
</button>

<button
  onClick={() => selectMoveTarget("frontLeft")}
  disabled={selectedDeckCardIndex === null}
  className="w-[65px] h-[42px] px-1 py-1 text-xs md:text-base bg-blue-500 text-white rounded disabled:bg-gray-400 whitespace-nowrap"
>
  左前
</button>

<button
  onClick={() => selectMoveTarget("frontRight")}
  disabled={selectedDeckCardIndex === null}
  className="w-[65px] h-[42px] px-1 py-1 text-xs md:text-base bg-blue-500 text-white rounded disabled:bg-gray-400 whitespace-nowrap"
>
  右前
</button>

<button
  onClick={() => selectMoveTarget("backLeft")}
  disabled={selectedDeckCardIndex === null}
  className="w-[65px] h-[42px] px-1 py-1 text-xs md:text-base bg-blue-500 text-white rounded disabled:bg-gray-400 whitespace-nowrap"
>
  左後
</button>

<button
  onClick={() => selectMoveTarget("backCenter")}
  disabled={selectedDeckCardIndex === null}
  className="w-[65px] h-[42px] px-1 py-1 text-xs md:text-base bg-blue-500 text-white rounded disabled:bg-gray-400 whitespace-nowrap"
>
  中央後列
</button>

<button
  onClick={() => selectMoveTarget("backRight")}
  disabled={selectedDeckCardIndex === null}
  className="w-[65px] h-[42px] px-1 py-1 text-xs md:text-base bg-blue-500 text-white rounded disabled:bg-gray-400 whitespace-nowrap"
>
  右後
</button>

<button
  onClick={() => setIsDeckViewerOpen(false)}
  className="w-[65px] h-[42px] px-1 py-1 text-xs md:text-base bg-gray-500 text-white rounded whitespace-nowrap"
>
  閉じる
</button>

</div>
</div>
<div className="overflow-y-auto p-3">
  <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
    {onePlayerDeck.slice(0, Number(deckViewCount) || onePlayerDeck.length).map((card, index) => (

<div
  key={`${card.id ?? card.card_no}-${index}`}
 onClick={() => {
  setSelectedDeckCardIndex((prev) => prev === index ? null : index);
  setSelectedMoveSource("deck");
}}
  className={`flex flex-col items-center cursor-pointer rounded p-1 ${
  selectedDeckCardIndex === index ? "ring-4 ring-blue-500" : ""
  }`}
  >
  <img
    src={getCardImage(card)}
    alt=""
    className="w-full rounded object-cover"
     />
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
)}
</div>

)}

{deckView === "edit" && (

    <>
<div className="flex flex-col md:flex-row gap-6 items-start -mx-2">

<div className="flex-1">

  <div className="flex flex-row gap-2 mb-2 items-center flex-nowrap">

        <input
          className="border p-2 flex-1 min-w-0 w-0 md:w-[300px]"
          placeholder="デッキ名"
          value={deckName}
          onChange={(e) =>
            setDeckName(e.target.value)
          }
        />

<button
  onClick={saveDeck}
  className="bg-green-600 text-white w-[60px] h-[38px] rounded text-sm shrink-0"
>
  保存
</button>

<button
  onClick={() => {
    setDeckView("list");
  }}
  className="bg-gray-500 text-white w-[52px] h-[38px] rounded text-sm shrink-0"
>
  戻る
</button>

<button
  onClick={() => setShowLimitModal(true)}
  className="bg-red-600 text-white w-[52px] h-[38px] rounded text-sm shrink-0"
>
  制限
</button>

</div>

<div className="mb-2">

<div className="flex items-center gap-2">
  <span className="font-bold whitespace-nowrap">
    国家:
  </span>

  <select
    className="border p-3 w-[300px] max-w-full"
    value={deckNation}
    onChange={(e)=>{
      setDeckNation(e.target.value);
      loadNationCards(e.target.value);
    }}
  >
<option value="">
  国家を選択
</option>
{nationList.map( (nation) => (
<option
  key={nation}
  value={nation}
  >
  {nation}
</option>
)
)}
</select>
</div>

</div>

<div
  id="deck-search-sticky-area"
 className="sticky top-[env(safe-area-inset-top)] z-30 flex flex-col md:static"
>

<div className="shrink-0 mt-2 mb-4 flex items-center justify-between gap-0">
<label
  htmlFor="includeNationless"
  className="flex items-center gap-1 whitespace-nowrap text-base"
>
  <input
    type="checkbox"
    id="includeNationless"
    checked={includeNationless}
    onChange={(e) => {
      const checked = e.target.checked;

      setIncludeNationless(checked);

      loadNationCards(
        deckNation,
        searchCardType,
        searchGrade,
        searchRarity,
        searchParallel,
        cardSearch,
        checked
      );
    }}
  />
  無国家表示
</label>

<label className="flex items-center gap-1 whitespace-nowrap text-base">
<input
type="checkbox"
checked={hideSameCard}
onChange={(e)=>{
setHideSameCard(e.target.checked);
}}
/>
同名非表示
</label>

<label className="flex items-center gap-1 whitespace-nowrap text-base">
  <input
    type="checkbox"
    checked={showTemporaryCards}
    onChange={(e) => {
  const checked = e.target.checked;
  setShowTemporaryCards(checked);

  if (checked) {
    loadTemporaryCards();
  }
}}
  />
  仮カード
</label>

</div>

<div className="mb-2">

<div className="flex gap-2">

<button
onClick={() => {

setDeckMode("ride");
setRideSelectMode(null);
setCardSearch("");


}}
className={`border px-2 py-2 border rounded text-[13px] flex-1 ${
deckMode==="ride"
? "bg-blue-500 text-white"
: "bg-white"
}`}
>
ライド
</button>

<button
onClick={() => {

setDeckMode("main");
setCardSearch("");

}}
className={`border px-2 py-2 border rounded text-[13px] flex-1 ${
  deckMode === "main"
    ? "bg-blue-500 text-white"
    : "bg-white"
}`}
>
  メイン
</button>

<button
onClick={() => {

setDeckMode("gdeck");
setCardSearch("");

}}
className={`border px-2 py-2 border rounded text-[13px] flex-1 ${
deckMode === "gdeck"
? "bg-blue-500 text-white"
: "bg-white"
}`}
>
Gデッキ
</button>

<button
onClick={() => {

setDeckMode("finisher");
setCardSearch("");

}}
className={`border px-2 py-2 border rounded text-[13px] flex-1 ${
deckMode==="finisher"
? "bg-blue-500 text-white"
: "bg-white"
}`}
>
必殺技
</button>

</div>

</div>

  {deckMode === "ride" && (

<div className="mb-4">

  <div className="flex gap-2 flex-wrap mt-3">

    <div
  onClick={() => {

  setRideSelectMode("g3");

  loadNationCards(
    deckNation,
    "",
    "3",
    "",
    "",
    ""
  );

}}
className={`border rounded w-[55px] h-[45px] overflow-hidden cursor-pointer ${
  rideSelectMode === "g3"
    ? "bg-yellow-300 border-red-500 border-2"
    : rideG3
      ? "bg-blue-500 text-white border-black"
      : "bg-yellow-300 border-black"
}`}
>

  <div
  className="
    w-full
    h-full
    flex
    items-center
    justify-center
    font-bold
  "
>
  G3
</div>
</div>

    <div
 onClick={() => {

  setRideSelectMode("g2");

  loadNationCards(
    deckNation,
    "",
    "2",
    "",
    "",
    ""
  );

}}
className={`border rounded w-[55px] h-[45px] overflow-hidden cursor-pointer ${
  rideSelectMode === "g2"
    ? "bg-yellow-300 border-red-500 border-2"
    : rideG3
      ? "bg-blue-500 text-white border-black"
      : "bg-yellow-300 border-black"
}`}
>
  <div
  className="
    w-full
    h-full
    flex
    items-center
    justify-center
    font-bold
  "
>
  G2
</div>
</div>

   <div
  onClick={() => {

  setRideSelectMode("g1");

  loadNationCards(
    deckNation,
    "",
    "1",
    "",
    "",
    ""
  );

}}
className={`border rounded w-[55px] h-[45px] overflow-hidden cursor-pointer ${
  rideSelectMode === "g1"
    ? "bg-yellow-300 border-red-500 border-2"
    : rideG3
      ? "bg-blue-500 text-white border-black"
      : "bg-yellow-300 border-black"
}`}
>
  <div
  className="
    w-full
    h-full
    flex
    items-center
    justify-center
    font-bold
  "
>
  G1
</div>
</div>

    <div
  onClick={() => {

  setRideSelectMode("g0");

  loadNationCards(
    deckNation,
    "",
    "0",
    "",
    "",
    ""
  );

}}
className={`border rounded w-[55px] h-[45px] overflow-hidden cursor-pointer ${
  rideSelectMode === "g0"
    ? "bg-yellow-300 border-red-500 border-2"
    : rideG3
      ? "bg-blue-500 text-white border-black"
      : "bg-yellow-300 border-black"
}`}
>
  <div
  className="
    w-full
    h-full
    flex
    items-center
    justify-center
    font-bold
  "
>
  G0
</div>
</div>

    <div
 onClick={async () => {

setRideSelectMode("generator");

const { data,error } =
await supabase
.from("cards")
.select("*")
.eq(
  "card_type",
  "ライドデッキクレスト"
)
.order("sort_order");

if(error){
  console.log(error);
  return;
}

setDeckSearchCards(
  data || []
);

}}
className={`border rounded w-[55px] h-[45px] overflow-hidden cursor-pointer ${
  rideSelectMode === "generator"
    ? "bg-yellow-300 border-red-500 border-2"
    : rideGenerator
      ? "bg-blue-500 text-white border-black"
      : "bg-yellow-300 border-black"
}`}
>

  <div
  className="
    w-full
    h-full
    flex
    items-center
    justify-center
    font-bold
  "
>
  GEN
</div>

</div>
</div>

</div>

)}

<div className="flex flex-col md:flex-row gap-4"></div>

<div className="flex-1">

<div className="flex flex-wrap gap-2">

  <input
type="text"
value={cardSearch}
onChange={(e)=>{
const value=e.target.value;
setCardSearch(value);

loadNationCards(
deckNation,
searchCardType,
searchGrade,
searchRarity,
searchParallel,
value
);
}}

placeholder="カード検索"
className="flex-1 border p-2"
/>

<button
onClick={() => {

  setCardSearch("");

  loadNationCards(
    deckNation,
    searchCardType,
    searchGrade,
    searchRarity,
    searchParallel,
    "",
    includeNationless,
    searchTrigger
  );

}}
    className="bg-red-500 text-white px-4 rounded"
  >
    ×
  </button>

  <button
    onClick={searchDeckCards}
    className="bg-blue-500 text-white px-6"
  >
    検索
  </button>

</div>

<div className="mt-4 flex items-start gap-2 w-full max-w-full min-w-0 overflow-hidden">

  {/* リセットボタン：左端固定 */}
  <button
    onClick={resetDeckFilters}
    className="bg-gray-500 text-white w-[44px] h-[42px] rounded shrink-0 flex items-center justify-center text-xl"
  >
    ×
  </button>

  {/* 絞り込みプルダウン：横スクロール */}
  <div className="flex w-0 flex-1 min-w-0 gap-4 overflow-x-auto overflow-y-hidden whitespace-nowrap pb-2">

    <select
      value={searchCardType}
      onChange={(e)=>{
        const value = e.target.value;
        setSearchCardType(value);
        loadNationCards(deckNation,value,searchGrade,searchRarity,searchParallel,cardSearch,includeNationless);
      }}
      className="border p-2 w-[165px] shrink-0"
    >
      <option value="">カードタイプ</option>
      <option value="ノーマルユニット">ノーマルユニット</option>
      <option value="トリガーユニット">トリガーユニット</option>
      <option value="Gユニット">Gユニット</option>
      <option value="ノーマルオーダー">ノーマルオーダー</option>
      <option value="ブリッツオーダー">ブリッツオーダー</option>
      <option value="セットオーダー">セットオーダー</option>
      <option value="トリガーオーダー">トリガーオーダー</option>
      <option value="ライドデッキクレスト">ライドデッキクレスト</option>
      <option value="必殺技">必殺技</option>
      <option value="その他">その他</option>
    </select>

    <select
      value={searchGrade}
      onChange={(e)=>{
        const value=e.target.value;
        setSearchGrade(value);
        loadNationCards(deckNation,searchCardType,value);
      }}
      className="border p-2 w-[120px] shrink-0"
    >
      <option value="">グレード</option>
      <option value="0">G0</option>
      <option value="1">G1</option>
      <option value="2">G2</option>
      <option value="3">G3</option>
      <option value="4">G4</option>
      <option value="5">G5以上</option>
    </select>

    <select
      value={searchRarity}
      onChange={(e)=>{
        const value=e.target.value;
        setSearchRarity(value);
        loadNationCards(deckNation,searchCardType,searchGrade,value);
      }}
      className="border p-2 w-[140px] shrink-0"
    >
      <option value="">レアリティ</option>
      {rarityList.map((r)=>(
        <option key={r} value={r}>{r}</option>
      ))}
    </select>

    <select
      value={searchTrigger}
      onChange={(e)=>{
        const value = e.target.value;
        setSearchTrigger(value);
        loadNationCards(
          deckNation,
          searchCardType,
          searchGrade,
          searchRarity,
          searchParallel,
          cardSearch,
          includeNationless,
          value
        );
      }}
      className="border p-2 w-[140px] shrink-0"
    >
      <option value="">トリガー</option>
      <option value="クリティカルトリガー＋10000">クリティカル</option>
      <option value="ドロートリガー＋10000">ドロー</option>
      <option value="フロントトリガー＋10000">フロント</option>
      <option value="ヒールトリガー＋10000">ヒール</option>
      <option value="オーバートリガー＋100000000">オーバー</option>
      <option value="スタンドトリガー＋10000">スタンド</option>
    </select>

    <select
      value={searchParallel}
      onChange={(e)=>{
        const value=e.target.value;
        setSearchParallel(value);
        loadNationCards(deckNation,searchCardType,searchGrade,searchRarity,value);
      }}
      className="border p-2 w-[140px] shrink-0"
    >
      <option value="">表示</option>
      <option value="normal">通常</option>
      <option value="parallel">パラレル</option>
    </select>

  </div>

</div>
</div>
<div
className="
mt-0
flex
flex-wrap
items-start
content-start
justify-start
gap-1

h-[calc(100dvh-180px)]
overflow-y-auto

md:h-[780px]
md:overflow-y-auto
"
>

{(showTemporaryCards
  ? [...displayTemporaryCards, ...displayDeckSearchCards]
  : displayDeckSearchCards
).map(
  (card) => (

    <div
      key={card.id}
      className="w-[115px] cursor-pointer hover:opacity-80"
      onClick={() => {

  if (deckMode === "ride") {

    const result = checkDeckLimit(card);

    if (!result.ok) {
      alert(result.message);
      return;
    }

  }

  if (rideSelectMode === "g3") {
    setRideG3(card);
    setRideSelectMode(null);
  }


        if (rideSelectMode === "g2") {
           setRideG2(card);
           setRideSelectMode(null);
         }

        if (rideSelectMode === "g1") {
          setRideG1(card);
          setRideSelectMode(null);
         }  

        if (rideSelectMode === "g0") {
          setRideG0(card);
          setRideSelectMode(null);
         }

        if (rideSelectMode === "generator") {
          setRideGenerator(card);
          setRideSelectMode(null);
         }

       if (deckMode === "main") {
        addToMainDeck(card);
}

       if (deckMode === "gdeck") {
        addToGDeck(card);  
}

      if (deckMode === "finisher") {
        addToFinisherDeck(card);
}

      }}
    >



<div className="relative">

<button
onClick={(e)=>{
e.stopPropagation();
setZoomCard(card);
}}
className="
absolute
top-1
right-1
z-10
bg-black/70
text-white
w-6
h-6
rounded
text-xs
"
>
🔍
</button>

<img
  src={getCardImage(card)}
  alt={card.card_name}
  className="w-full h-[165px] object-contain border"
/>

<div className="absolute bottom-0 left-0 right-0 flex items-center justify-between px-2 bg-black/70 text-white font-bold">

<button
onClick={(e)=>{
e.stopPropagation();

if(deckMode==="main"){
removeFromMainDeck(card.card_no);
}

if(deckMode==="gdeck"){
removeFromGDeck(card.card_no);
}

if(deckMode==="finisher"){
removeFromFinisherDeck(card.card_no);
}
}}
>
-
</button>

<span>
{deckMode==="gdeck"
? getGDeckCount(card)
: deckMode==="finisher"
? getFinisherDeckCount(card)
: getDeckCount(card)
}
</span>

<button
onClick={(e)=>{
e.stopPropagation();

if(deckMode==="main"){
addToMainDeck(card);
}

if(deckMode==="gdeck"){
addToGDeck(card);
}

if(deckMode==="finisher"){
addToFinisherDeck(card);
}
}}
>
+
</button>

</div>

</div>

</div>

 ))}

</div>

</div>

</div>

<div ref={deckImageRef}className="hidden md:block border rounded p-4 bg-white w-[1050px]">


<div className="flex justify-between items-center mb-4">

<div className={`font-bold text-xl ${savingDeckImage ? "mb-2" : "mb-4"}`}>
  {savingDeckImage ? deckName : "デッキ内容"}
</div>

{!savingDeckImage && (
  <button
    onClick={saveDeckImage}
    className="bg-blue-500 text-white px-4 py-2 rounded"
  >
    デッキ画像保存
  </button>
)}
</div>

  <div className="font-bold mb-2">
    ライドデッキ
  </div>

  <div className={`flex gap-2 ${savingDeckImage ? "mb-2" : "mb-4"}`}>

    {rideG3 && (
      <img
  src={getCardImage(rideG3)}
  alt=""
  className="w-[120px] border rounded cursor-pointer"
  onClick={() => setZoomCard(rideG3)}
/>
    )}

    {rideG2 && (
     <img
  src={getCardImage(rideG2)}
  alt=""
  className="w-[120px] border rounded cursor-pointer"
  onClick={() => setZoomCard(rideG2)}
/>
    )}

    {rideG1 && (
      <img
  src={getCardImage(rideG1)}
  alt=""
  className="w-[120px] border rounded cursor-pointer"
  onClick={() => setZoomCard(rideG1)}
/>
    )}

    {rideG0 && (
<img
  src={getCardImage(rideG0)}
  alt=""
  className="w-[120px] border rounded cursor-pointer"
  onClick={() => setZoomCard(rideG0)}
/>
    )}

    {rideGenerator && (
 <img
  src={getCardImage(rideGenerator)}
  alt=""
  className="w-[120px] border rounded cursor-pointer"
  onClick={() => setZoomCard(rideGenerator)}
/>
)}

  </div>

  <div
  className={`font-bold mb-2 ${
    savingDeckImage
      ? ""
      : mainDeck.length > 50
      ? "text-red-600"
      : mainDeck.length === 50
      ? "text-green-600"
      : ""
  }`}
>
  メインデッキ ({mainDeck.length}/50)
</div>

 <div className={`flex gap-2 flex-wrap ${savingDeckImage ? "mb-2" : "mb-4"}`}>

{displayMainDeckGrouped.map((item:any)=>(
    <div
      key={item.card.id}
      className="w-[120px] relative"
    >
      
<img
  src={getCardImage(item.card)}
  alt=""
  className="w-full border rounded cursor-pointer"
  onClick={() => setZoomCard(item.card)}
/>
{!savingDeckImage && item.card.isTemporaryCard && (
  <>
    <button
      type="button"
      className="absolute left-1 top-1/2 -translate-y-1/2 z-10 rounded-full bg-black/70 text-white w-7 h-7 flex items-center justify-center"
      onClick={(e) => {
        e.stopPropagation();
        moveTemporaryCard(item.card, -1);
      }}
    >
      ‹
    </button>

    <button
      type="button"
      className="absolute right-1 top-1/2 -translate-y-1/2 z-10 rounded-full bg-black/70 text-white w-7 h-7 flex items-center justify-center"
      onClick={(e) => {
        e.stopPropagation();
        moveTemporaryCard(item.card, 1);
      }}
    >
      ›
    </button>
  </>
)}
      <div
        className="
          absolute
          bottom-0
          left-0
          right-0
          bg-black/70
          text-white
          text-sm
          flex
          items-center
          justify-between
          px-1
        "
      >

      {!savingDeckImage && (
  <button
    className="px-1 font-bold"
    onClick={() =>
      removeFromMainDeck(
        item.card.card_no
      )
    }
  >
    −
  </button>
)}

{savingDeckImage ? (
  <span
    className="
      absolute
      bottom-1
      right-1
      bg-black/80
      text-white
      rounded
      px-2
      py-1
      text-lg
      font-bold
      leading-none
    "
  >
    {item.count}
  </span>
) : (
  <span>{item.count}</span>
)}
      {!savingDeckImage && (
  <button
    className="px-1 font-bold"
    onClick={() =>
      addToMainDeck(
        item.card
      )
    }
  >
    ＋
  </button>
)}
      </div>

    </div>

  ))}

</div>

 {(!savingDeckImage || gDeck.length > 0) && (
  <div
    className={`font-bold mb-2 ${
      savingDeckImage
        ? ""
        : gDeck.length > 16
        ? "text-red-600"
        : "text-green-600"
    }`}
  >
    Gデッキ ({gDeck.length}/16)
  </div>
)}

  <div className="flex gap-2 flex-wrap mt-1">

  {gDeckGrouped.map((item: any) => (

    <div
      key={item.card.id}
      className="w-[120px] relative"
    >

<img
  src={getCardImage(item.card)}
  alt=""
  className="w-full border rounded cursor-pointer"
  onClick={() => setZoomCard(item.card)}
/>

      <div
        className="
          absolute
          bottom-0
          left-0
          right-0
          bg-black/70
          text-white
          text-sm
          flex
          items-center
          justify-between
          px-1
        "
      >

       <button
  className="px-1 font-bold"
  onClick={() => {

    console.log(
"G MINUS",
item.card.card_no
);

    removeFromGDeck(
item.card.card_no
);

  }}
>
  −
</button>

 {savingDeckImage ? (
  <span
    className="
      absolute
      bottom-1
      right-1
      bg-black/80
      text-white
      rounded
      px-2
      py-1
      text-lg
      font-bold
      leading-none
      z-20
    "
  >
    ×{item.count}
  </span>
) : (
  <span>{item.count}</span>
)}

        <button
  className="px-1 font-bold"
  onClick={() => {

    console.log(
      "G PLUS",
      item.card.card_name
    );

    addToGDeck(
      item.card
    );

  }}
>
  ＋
</button>

</div>

</div>

 ))}

</div>

{(!savingDeckImage || finisherDeck.length > 0) && (
  <div
    className={`font-bold mb-2 ${
      savingDeckImage
        ? ""
        : finisherDeck.length > 16
        ? "text-red-600"
        : finisherDeck.length === 16
        ? "text-green-600"
        : ""
    }`}
  >
    必殺技デッキ ({finisherDeck.length}/16)
  </div>
)}

<div className="flex gap-2 flex-wrap mt-1">

  {finisherDeckGrouped.map((item:any)=>(

<div key={item.card.id} className="w-[120px] relative">
<img
  src={getCardImage(item.card)}
  alt=""
  className="w-full border rounded cursor-pointer"
  onClick={() => setZoomCard(item.card)}
/>
<div className="absolute bottom-0 left-0 right-0 bg-black/70 text-white text-sm flex items-center justify-between px-1">
<button className="px-1 font-bold" onClick={() => removeFromFinisherDeck(item.card.card_no)}>−</button>
<span>{item.count}</span>
<button className="px-1 font-bold" onClick={() => addToFinisherDeck(item.card)}>＋</button>
</div>

<div className="absolute bottom-0 left-0 right-0 bg-black/70 text-white text-sm flex items-center justify-between px-1">

<button
className="px-1 font-bold"
onClick={()=>removeFromFinisherDeck(item.card.card_no)}
>
−
</button>

{savingDeckImage ? (
  <span
    className="
      absolute
      bottom-1
      right-1
      bg-black/80
      text-white
      rounded
      px-2
      py-1
      text-lg
      font-bold
      leading-none
      z-20
    "
  >
    ×{item.count}
  </span>
) : (
  <span>{item.count}</span>
)}

<button
className="px-1 font-bold"
onClick={()=>addToFinisherDeck(item.card)}
>
＋
</button>

</div>

</div>

  ))}

</div>

</div>

</div>

{/* スマホ用デッキボタン */}
{showDeckButton && (

<button
  onClick={() => setShowDeckModal(true)}
  className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-blue-500 text-white border-2 border-black px-6 py-2 rounded font-bold md:hidden z-50"
>

  <div className="text-base text-center">
  デッキ
</div>

<div className="text-sm text-center">
  {mainDeck.length}/50 ・ {gDeck.length}/16
</div>

</button>

)}

{showDeckModal && (

<div className="fixed inset-0 bg-black/50 z-[60] md:hidden">

<div ref={deckImageRef} className="absolute inset-1 bg-white rounded p-2 overflow-y-auto">

<button
  onClick={() => setShowDeckModal(false)}
  className={`absolute top-2 right-3 text-3xl font-bold ${
    savingDeckImage ? "hidden" : ""
  }`}
>
      ×
    </button>

    <div
  className={`flex justify-center mb-4 mt-10 ${
    savingDeckImage ? "hidden" : ""
  }`}
>
  <button
    onClick={saveDeckImage}
    className="bg-green-600 text-white px-6 py-2 rounded font-bold"
  >
    デッキ画像保存
  </button>
</div>

<div className="text-2xl font-bold mb-4">

  {savingDeckImage ? deckName : "デッキ内容"}

</div>
    
<div className="font-bold mb-2">
  ライドデッキ
</div>

<div className="flex justify-between mb-4">

  {rideG3 && (
    <img
  src={getCardImage(rideG3)}
  alt=""
  className="w-[19%] border rounded cursor-pointer"
  onClick={() => setZoomCard(rideG3)}
/>
  )}

  {rideG2 && (
   <img
  src={getCardImage(rideG2)}
  alt=""
  className="w-[19%] border rounded cursor-pointer"
  onClick={() => setZoomCard(rideG2)}
/>
  )}

  {rideG1 && (
    <img
  src={getCardImage(rideG1)}
  alt=""
  className="w-[19%] border rounded cursor-pointer"
  onClick={() => setZoomCard(rideG1)}
/>
  )}

  {rideG0 && (
<img
  src={getCardImage(rideG0)}
  alt=""
  className="w-[19%] border rounded cursor-pointer"
  onClick={() => setZoomCard(rideG0)}
/>
  )}

  {rideGenerator && (
    <img
  src={getCardImage(rideGenerator)}
  alt=""
  className="w-[19%] border rounded cursor-pointer"
  onClick={() => setZoomCard(rideGenerator)}
/>
  )}

</div>
<div
className={`font-bold mb-2 ${
mainDeck.length > 50
? "text-red-600"
: mainDeck.length === 50
? "text-green-600"
: ""
}`}
>
メインデッキ ({mainDeck.length}/50)
</div>

<div className="flex flex-wrap gap-1 mb-4">

{displayMainDeckGrouped.map((item:any)=>(

<div
key={item.card.id}
className="w-[19%] relative"
>

<img
  src={getCardImage(item.card)}
  alt=""
  className="w-full border rounded cursor-pointer"
  loading="eager"
  decoding="sync"
  onClick={() => setZoomCard(item.card)}
/>

{!savingDeckImage && item.card.isTemporaryCard && (
  <>
    <button
      type="button"
      className="absolute left-1 top-1/2 -translate-y-1/2 z-10 rounded-full bg-black/70 text-white w-6 h-6 flex items-center justify-center text-lg font-bold"
      onClick={(e) => {
        e.stopPropagation();
        moveTemporaryCard(item.card, -1);
      }}
    >
      ‹
    </button>

    <button
      type="button"
      className="absolute right-1 top-1/2 -translate-y-1/2 z-10 rounded-full bg-black/70 text-white w-6 h-6 flex items-center justify-center text-lg font-bold"
      onClick={(e) => {
        e.stopPropagation();
        moveTemporaryCard(item.card, 1);
      }}
    >
      ›
    </button>
  </>
)}

<div
  className={`absolute bottom-0 left-0 right-0 bg-black/70 text-white text-lg flex items-center justify-between px-1 ${
    savingDeckImage ? "hidden" : ""
  }`}
>

 <button className="text-2xl font-bold px-1 leading-none" onClick={() => removeFromMainDeck(item.card.card_no)}>
  −
</button>

  <span>
    {item.count}
  </span>

  <button className="text-2xl font-bold px-1 leading-none" onClick={() => addToMainDeck(item.card)}>
  ＋
</button>

</div>

{savingDeckImage && (
  <div className="absolute bottom-1 right-1 bg-black/80 text-white text-lg font-bold rounded px-2 py-1">
    ×{item.count}
  </div>
)}

</div>

))}

</div>

<div
className={`font-bold mb-2 ${
gDeck.length > 16
? "text-red-600"
: "text-green-600"
}`}
>
Gデッキ ({gDeck.length}/16)
</div>

<div className="flex flex-wrap gap-1">

{gDeckGrouped.map((item:any) => (

<div
key={item.card.id}
className="w-[19%] relative"
>

<img
  src={getCardImage(item.card)}
  alt=""
  className="w-full border rounded cursor-pointer"
  onClick={() => setZoomCard(item.card)}
/>

<div
  className={`absolute bottom-0 left-0 right-0 bg-black/70 text-white text-lg flex items-center justify-between px-1 ${
    savingDeckImage ? "hidden" : ""
  }`}
>

<button className="text-2xl font-bold leading-none" onClick={() => removeFromGDeck(item.card.card_no)}>−</button>
<span>{item.count}</span>
<button className="text-2xl font-bold leading-none" onClick={() => addToGDeck(item.card)}>＋</button>
</div>
{savingDeckImage && (
  <div className="absolute bottom-1 right-1 bg-black/80 text-white text-lg font-bold rounded px-2 py-1">
    ×{item.count}
  </div>
)}
</div>

))}

</div>

<div
className={`font-bold mb-2 ${
finisherDeck.length > 16
? "text-red-600"
: finisherDeck.length === 16
? "text-green-600"
: ""
}`}
>
必殺技デッキ ({finisherDeck.length}/16)
</div>

<div className="flex flex-wrap gap-1">

{finisherDeckGrouped.map((item:any)=>(

<div key={item.card.id} className="w-[19%] relative">
<img
  src={getCardImage(item.card)}
  alt=""
  className="w-full border rounded cursor-pointer"
  onClick={() => setZoomCard(item.card)}
/>

<div
  className={`
    absolute
    bottom-0
    left-0
    right-0
    bg-black/70
    text-white
    text-lg
    flex
    items-center
    justify-between
    px-1
    ${savingDeckImage ? "hidden" : ""}
  `}
>

<button
className="text-2xl font-bold leading-none"
onClick={()=>removeFromFinisherDeck(item.card.card_no)}
>
−
</button>

<span>{item.count}</span>

<button
className="text-2xl font-bold leading-none"
onClick={()=>addToFinisherDeck(item.card)}
>
＋
</button>

</div>

{savingDeckImage && (
  <div
    className="absolute bottom-1 right-1 bg-black/80 text-white text-lg font-bold rounded px-2 py-1"
  >
    ×{item.count}
  </div>
)}

</div>

))}

</div>

</div>


</div>

)}

 </>

 )}

</div>

)}

{user && activeTab === "home" && (

<>

{homeView === "products" && (
<>

<div className="w-full">

<div className="relative flex flex-row md:inline-flex gap-2 mb-3">

  <div className="relative flex-1">

    <input
      className="border p-3 w-full md:w-[500px] pr-10"
      placeholder="カード検索"
      value={cardSearch}
      onChange={(e) => setCardSearch(e.target.value)}
      onKeyDown={(e) => {
  if (e.key === "Enter") {
    e.currentTarget.blur();
    searchCards();
  }
}}
    />
{cardSearch && (
  <button
    type="button"
onClick={() => {
  setCardSearch("");
  setCards([]);
  setSelectedHomeProduct(null);
  setIsSearchResult(false);
  setHomeView("products");
  loadProducts();
}}
    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 opacity-60 hover:opacity-100 text-xl leading-none"
  >
    ×
  </button>
)}
  </div>

  <button
  type="button"
  className="border px-4 py-3 bg-gray-500 text-white whitespace-nowrap"
  onClick={() => setShowSearchDetail((prev) => !prev)}
>
  詳細
</button>
{showSearchDetail && (
  <div className="absolute top-full left-0 mt-2 z-50 bg-white border rounded shadow-lg p-3 w-[220px]">
    <div className="font-bold mb-2">
      検索対象
    </div>

    <label className="flex items-center gap-2 mb-2">
      <input
        type="checkbox"
        checked={searchFields.includes("all")}
        onChange={() => {
          setSearchFields(["all"]);
        }}
      />
      全て
    </label>

    {[
      ["card_name", "カード名"],
      ["card_text", "テキスト"],
      ["card_no", "カード番号"],
      ["race", "種族"],
      ["illustrator", "イラストレーター"],
    ].map(([value, label]) => (
      <label
        key={value}
        className="flex items-center gap-2 mb-2"
      >
        <input
          type="checkbox"
          checked={searchFields.includes(value)}
          onChange={() => {
            setSearchFields((prev) => {
              const next = prev.includes(value)
                ? prev.filter((item) => item !== value)
                : [...prev.filter((item) => item !== "all"), value];

              return next.length === 0 ? ["all"] : next;
            });
          }}
        />
        {label}
      </label>
    ))}
  </div>
)}

  <button
    className="border px-6 py-3 bg-blue-500 text-white w-24 md:w-[80px] whitespace-nowrap flex items-center justify-center"
    onClick={() => {
      searchCards();
    }}
  >
    検索
  </button>

</div>

<div className="flex gap-2 mt-4 items-center">

  <button
    className="bg-gray-500 text-white w-12 h-12 rounded flex-shrink-0 text-2xl -translate-y-[3px]"
    onClick={() => {
      setCardSearch("");
      setSearchNation("");
      setHomeCardType("");
      setHomeGrade("");
      setHomeRarity("");
      setHomeTrigger("");
    }}
  >
    ×
  </button>

  <div className="flex gap-4 overflow-x-auto pb-2 min-w-0">

    <select value={searchNation} onChange={(e)=>setSearchNation(e.target.value)} className="border p-2 w-[170px] flex-shrink-0">
      <option value="">国家</option>
      {nationList.map((nation)=>(
        <option key={nation} value={nation}>{nation}</option>
      ))}
    </select>

    <select value={homeCardType} onChange={(e)=>setHomeCardType(e.target.value)} className="border p-2 w-[165px] flex-shrink-0">
      <option value="">カードタイプ</option>
      <option value="ノーマルユニット">ノーマルユニット</option>
      <option value="トリガーユニット">トリガーユニット</option>
      <option value="Gユニット">Gユニット</option>
      <option value="ノーマルオーダー">ノーマルオーダー</option>
      <option value="ブリッツオーダー">ブリッツオーダー</option>
      <option value="セットオーダー">セットオーダー</option>
      <option value="トリガーオーダー">トリガーオーダー</option>
      <option value="ライドデッキクレスト">ライドデッキクレスト</option>
      <option value="必殺技">必殺技</option>
      <option value="その他">その他</option>
    </select>

    <select value={homeGrade} onChange={(e)=>setHomeGrade(e.target.value)} className="border p-2 w-[120px] flex-shrink-0">
      <option value="">グレード</option>
      <option value="0">G0</option>
      <option value="1">G1</option>
      <option value="2">G2</option>
      <option value="3">G3</option>
      <option value="4">G4</option>
      <option value="5">G5以上</option>
    </select>

    <select value={homeRarity} onChange={(e)=>setHomeRarity(e.target.value)} className="border p-2 w-[140px] flex-shrink-0">
      <option value="">レアリティ</option>
      {rarityList.map((r)=>(
        <option key={r} value={r}>{r}</option>
      ))}
    </select>

    <select value={homeTrigger} onChange={(e)=>setHomeTrigger(e.target.value)} className="border p-2 w-[140px] flex-shrink-0">
      <option value="">トリガー</option>
      <option value="クリティカルトリガー＋10000">クリティカル</option>
      <option value="ドロートリガー＋10000">ドロー</option>
      <option value="フロントトリガー＋10000">フロント</option>
      <option value="ヒールトリガー＋10000">ヒール</option>
      <option value="オーバートリガー＋100000000">オーバー</option>
      <option value="スタンドトリガー＋10000">スタンド</option>
    </select>

  </div>

</div>


<div className="grid grid-cols-2 md:grid-cols-10 gap-4 mt-6">

  {products
.filter((product) => {

  const searchMatch =
    homeSearch === "" ||

    product.product_code
      ?.toLowerCase()
      .includes(
        homeSearch.toLowerCase()
      ) ||

    product.product_name
      ?.toLowerCase()
      .includes(
        homeSearch.toLowerCase()
      );

    return searchMatch;
})
.map((product) => (

<div
key={product.id}
className="border rounded p-3 bg-white cursor-pointer hover:bg-gray-100 w-full"
onClick={() => {
  window.history.pushState(
    { view: "cards" },
    "",
    "#cards"
  );

  window.scrollTo({
    top: 0,
    behavior: "auto",
  });

  setSelectedHomeProduct(product);
  setIsSearchResult(false);
  setRarityView("all");
  setHomeView("cards");
  loadCards(product.id);
}}
          >
            <div className="font-bold text-lg md:text-xl">
              {product.product_code}
            </div>

            <div className="mt-2">
              {product.product_name}
            </div>
          </div>

        ))}

    </div>


</div>
<div className="-mx-4 mt-10 border-t bg-gray-200 pt-6 px-4 pb-6 text-sm text-gray-800 leading-7">
  <p>
    当サイトに利用しているカード画像等は、
    カードファイト!! ヴァンガード公式ポータルサイト
    （https://cf-vanguard.com/）より、
    ガイドラインに従って転載しております。
  </p>

  <p className="mt-2">
    該当画像の再利用（転載・配布等）は禁止しております。
  </p>

  <p className="mt-2">
    ©bushiroad All Rights Reserved.
  </p>
</div>
</>

)}

</>

)}

{homeView === "cards" && (
<>
  <button
    onClick={() => {
     setRarityView("all");
     setHomeView("products");
     setSelectedHomeProduct(null);
}}
    className="hidden md:inline-block border bg-white px-4 py-2 mb-4"
  >
    戻る
  </button>

<div className="flex flex-col md:flex-row md:items-center gap-4 mb-6">

  <h2 className="text-xl md:text-3xl font-bold">
    {selectedHomeProduct?.product_code}{" "}
    {selectedHomeProduct?.product_name}
  </h2>

</div>

{!isSearchResult && (
  <div className="flex flex-wrap gap-2 mt-4 mb-6">

<button
  className="border bg-white px-3 py-2 text-sm md:text-base"
  onClick={() => setRarityView("all")}
>
  全て
</button>

<button
  className="border bg-white px-3 py-2 text-sm md:text-base"
  onClick={() => setRarityView("normal")}
>
  通常
</button>

<button
  className="border bg-white px-3 py-2 text-sm md:text-base"
  onClick={() => setRarityView("parallel")}
>
  パラレル
</button>

<div className="flex flex-wrap gap-2 mt-2">
  {[...new Set(cards.map((card) => card.nation).filter(Boolean))].map((nation) => (
    <button
      key={nation}
className={`border bg-white px-3 py-2 text-sm md:text-base ${
  productNation === nation ? "bg-yellow-300" : ""
}`}
      onClick={() => {
        if (productNation === nation) {
          setProductNation("");
        } else {
          setProductNation(nation);
        }
      }}
    >
      {({
        "ドラゴンエンパイア": "ドラエン",
        "ダークステイツ": "ダクステ",
        "ブラントゲート": "ブラゲ",
        "ケテルサンクチュアリ": "ケテル",
        "リリカルモナステリオ": "リリモナ",
      } as Record<string, string>)[nation] || nation}
    </button>
  ))}
</div>

</div>
)}


{isSearchResult && (
<div className="w-full">

<div className="relative flex flex-row md:inline-flex gap-2 mb-3">

  <div className="relative flex-1">

    <input
      className="border p-3 w-full md:w-[500px] pr-10"
      placeholder="カード検索"
      value={cardSearch}
      onChange={(e)=>setCardSearch(e.target.value)}
      onKeyDown={(e)=>{
        if(e.key==="Enter"){
          e.currentTarget.blur();
          searchCards();
        }
      }}
    />

{cardSearch && (
<button
type="button"
onClick={()=>{
  setCardSearch("");
  setSearchNation("");
  setHomeCardType("");
  setHomeGrade("");
  setHomeRarity("");
  setHomeTrigger("");
  searchCards();
}}
className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 opacity-60 hover:opacity-100 text-xl leading-none"
>
×
</button>
)}

  </div>
<button
  type="button"
  className="border px-4 py-3 bg-gray-500 text-white whitespace-nowrap"
  onClick={() => setShowSearchDetail((prev) => !prev)}
>
  詳細
</button>

{showSearchDetail && (
  <div className="absolute z-50 mt-12 bg-white border rounded shadow-lg p-3 w-[220px]">
    <div className="font-bold mb-2">
      検索対象
    </div>

    <label className="flex items-center gap-2 mb-2">
      <input
        type="checkbox"
        checked={searchFields.includes("all")}
        onChange={() => {
          setSearchFields(["all"]);
        }}
      />
      全て
    </label>

    {[
      ["card_name", "カード名"],
      ["card_text", "テキスト"],
      ["card_no", "カード番号"],
      ["race", "種族"],
      ["illustrator", "イラストレーター"],
    ].map(([value, label]) => (
      <label key={value} className="flex items-center gap-2 mb-2">
        <input
          type="checkbox"
          checked={searchFields.includes(value)}
          onChange={() => {
            setSearchFields((prev) => {
              const next = prev.includes(value)
                ? prev.filter((item) => item !== value)
                : [...prev.filter((item) => item !== "all"), value];

              return next.length === 0 ? ["all"] : next;
            });
          }}
        />
        {label}
      </label>
    ))}
  </div>
)}

<button
className="border px-6 py-3 bg-blue-500 text-white w-24 md:w-[80px] whitespace-nowrap flex items-center justify-center"
onClick={searchCards}
>
検索
</button>

</div>
<div className="flex gap-2 mt-4 items-center">

  <button
    className="bg-gray-500 text-white w-12 h-12 rounded flex-shrink-0 text-2xl -translate-y-[3px]"
    onClick={() => {
      setCardSearch("");
      setSearchNation("");
      setHomeCardType("");
      setHomeGrade("");
      setHomeRarity("");
      setHomeTrigger("");
    }}
  >
    ×
  </button>

  <div className="flex gap-4 overflow-x-auto pb-2 min-w-0">

    <select value={searchNation} onChange={(e)=>setSearchNation(e.target.value)} className="border p-2 w-[170px] flex-shrink-0">
      <option value="">国家</option>
      {nationList.map((nation)=>(
        <option key={nation} value={nation}>{nation}</option>
      ))}
    </select>

    <select value={homeCardType} onChange={(e)=>setHomeCardType(e.target.value)} className="border p-2 w-[165px] flex-shrink-0">
      <option value="">カードタイプ</option>
      <option value="ノーマルユニット">ノーマルユニット</option>
      <option value="トリガーユニット">トリガーユニット</option>
      <option value="Gユニット">Gユニット</option>
      <option value="ノーマルオーダー">ノーマルオーダー</option>
      <option value="ブリッツオーダー">ブリッツオーダー</option>
      <option value="セットオーダー">セットオーダー</option>
      <option value="トリガーオーダー">トリガーオーダー</option>
      <option value="ライドデッキクレスト">ライドデッキクレスト</option>
      <option value="必殺技">必殺技</option>
      <option value="その他">その他</option>
    </select>

    <select value={homeGrade} onChange={(e)=>setHomeGrade(e.target.value)} className="border p-2 w-[120px] flex-shrink-0">
      <option value="">グレード</option>
      <option value="0">G0</option>
      <option value="1">G1</option>
      <option value="2">G2</option>
      <option value="3">G3</option>
      <option value="4">G4</option>
      <option value="5">G5以上</option>
    </select>

    <select value={homeRarity} onChange={(e)=>setHomeRarity(e.target.value)} className="border p-2 w-[140px] flex-shrink-0">
      <option value="">レアリティ</option>
      {rarityList.map((r)=>(
        <option key={r} value={r}>{r}</option>
      ))}
    </select>

    <select value={homeTrigger} onChange={(e)=>setHomeTrigger(e.target.value)} className="border p-2 w-[140px] flex-shrink-0">
      <option value="">トリガー</option>
      <option value="クリティカルトリガー＋10000">クリティカル</option>
      <option value="ドロートリガー＋10000">ドロー</option>
      <option value="フロントトリガー＋10000">フロント</option>
      <option value="ヒールトリガー＋10000">ヒール</option>
      <option value="オーバートリガー＋100000000">オーバー</option>
      <option value="スタンドトリガー＋10000">スタンド</option>
    </select>

  </div>

</div>
  <div className="flex flex-wrap gap-2 mt-4">

    <button
      className="border px-4 py-2"
      onClick={() => setRarityView("all")}
    >
      全て
    </button>

    <button
      className="border px-4 py-2"
      onClick={() => setRarityView("normal")}
    >
      通常レアリティ
    </button>

    <button
      className="border px-4 py-2"
      onClick={() => setRarityView("parallel")}
    >
      パラレル
    </button>

  </div>

</div>
)}

  <div className="grid grid-cols-3 md:grid-cols-10 gap-2 mt-6">
  {cards
    .filter((card) => {


if (
  productNation !== "" &&
  card.nation !== productNation
) {
  return false;
}
      const normalList =
  card.products?.normal_rarity
    ?.split(",")
    .map((r: string) => r.trim()) || [];

const parallelList =
  card.products?.parallel_rarity
    ?.split(",")
    .map((r: string) => r.trim()) || [];

if (rarityView === "normal") {
  return (
    normalList.includes(card.rarity) &&
    !specialParallelCardIds.has(card.id)
  );
}

if (rarityView === "parallel") {
  return (
    parallelList.includes(card.rarity) ||
    specialParallelCardIds.has(card.id)
  );
}

      return true;
    })
    .map((card) => (
    <div
      key={card.id}
      className="border rounded p-2 md:p-3 w-full bg-white cursor-pointer hover:bg-gray-100"
onClick={() => {
      // カード一覧のスクロール位置を保存
      cardListScrollPosition.current = window.scrollY;

      window.history.pushState(
       { view: "detail" },
       "",
       "#detail"
     );
       setPreviousTab("");
       setHomeDetailFrom("cards");
       setSelectedHomeCard(card);
       loadCollection(card.id);
       setHomeView("detail");
       window.scrollTo({
       top: 0,
       behavior: "instant"
});
}}
>
{getCardImage(card) ? (
<div className="aspect-[63/88] flex items-center justify-center mb-2">
  <img
    src={getCardImage(card)}
    alt={card.card_name}
    loading="lazy"
    decoding="async"
    className="max-w-full max-h-full"
  />
</div>
) : (
  <div className="w-full h-[300px] border flex items-center justify-center">
    No Image
  </div>
)}

{showCardNames && (
  <div className="font-bold text-xs md:text-base">
    {card.card_name}
  </div>
)}

{showCollectionCounts && (
  <div className="text-xs md:text-sm">
    所持：
    {card.card_collection?.[0]?.owned_count || 0}
    {" / "}
    不足：
    {card.card_collection?.[0]?.shortage_count || 0}
  </div>
)}
    </div>
  ))}
</div>

<FloatingBackButton
  onClick={() => {
    setRarityView("all");
if (isSearchResult) {
  setCards([]);
  setSelectedHomeProduct(null);
  setIsSearchResult(false);
  setHomeView("products");
   } else {
      setHomeView("products");
      setSelectedHomeProduct(null);
    }

    window.scrollTo({
      top: 0,
      behavior: "instant",
    });
  }}
/>

</>
)}

{homeView === "detail" && (
<>
  <button
onClick={() => {
  if (homeDetailFrom === "favorite") {
    setActiveTab("favorite");
  } else if (homeDetailFrom === "wanted") {
    setActiveTab("wanted");
  } else {
    setActiveTab("home");
  }

  setHomeView(homeDetailFrom);
  setSelectedHomeCard(null);
}}
    className="hidden md:inline-block border px-4 py-2 mb-4"
  >
    戻る
  </button>

<h1
  className="text-[16px] md:text-4xl font-bold whitespace-nowrap"
  onTouchStart={() => {
    const timer = setTimeout(() => {
      copyCardName();
    }, 1000);

    setPressTimer(timer);
  }}
  onTouchEnd={() => {
    if (pressTimer) {
      clearTimeout(pressTimer);
    }
  }}
>
  {selectedHomeCard?.card_name}
</h1>
{copied && (
  <div className="text-green-600 font-bold mb-4">
    コピーしました
  </div>
)}

<div className="text-base md:text-xl mb-6">
  <div>
    収録商品：{selectedHomeCard?.products?.product_name}　{selectedHomeCard?.card_no}
  </div>

  <div>
    レアリティ：【{selectedHomeCard?.rarity}】
  </div>
</div>

<div className="grid grid-cols-[120px_minmax(0,1fr)] gap-3 items-start mb-8 md:flex md:flex-nowrap md:gap-8">

<div className="contents md:block">

{selectedHomeCard?.image_url && (
<img
  src={getCardImage(selectedHomeCard)}
  alt={selectedHomeCard.card_name}
  onClick={() => setZoomCard(selectedHomeCard)}
className="w-[125px] md:w-[280px] mb-2 cursor-pointer"
/>
)}
<div className="
mt-4
bg-white
rounded-xl
shadow
px-2
py-3
flex
items-center
justify-between
gap-2
col-span-2
hidden md:flex
">

<div className="flex gap-4 items-start">

<div className="flex flex-col items-center">

<h2 className="text-xs font-bold whitespace-nowrap mb-1">
所持枚数
</h2>

<div className="flex items-center gap-2">

      <button
  onClick={async () => {

    const newCount =
      Math.max(
        0,
        ownedCount - 1
      );

    setOwnedCount(newCount);

    await saveCollection(
      selectedHomeCard.id,
      {
        owned_count: newCount,
      }
    );

  }}
  className="w-8 h-8 border"
>
  -
</button>

<div className="font-bold w-5 text-center text-sm">
  {ownedCount}
</div>

      <button
  onClick={async () => {

    const newCount =
      ownedCount + 1;

    setOwnedCount(newCount);

    await saveCollection(
      selectedHomeCard.id,
      {
        owned_count: newCount,
      }
    );

  }}
  className="w-8 h-8 border"
>
  +
</button>
</div>
</div>

<div className="flex flex-col items-center">

<h2 className="text-xs font-bold whitespace-nowrap mb-1">
不足枚数
</h2>

<div className="flex items-center gap-2">

  <button
    onClick={async () => {

      const newCount =
        Math.max(
          0,
          shortageCount - 1
        );

      setShortageCount(newCount);

      await saveCollection(
        selectedHomeCard.id,
        {
          shortage_count: newCount,
        }
      );

    }}
    className="w-8 h-8 border"
  >
    -
  </button>

<div className="font-bold w-5 text-center text-sm">
  {shortageCount}
</div>

  <button
    onClick={async () => {

      const newCount =
        shortageCount + 1;

      setShortageCount(newCount);

      await saveCollection(
        selectedHomeCard.id,
        {
          shortage_count: newCount,
        }
      );

    }}
    className="w-8 h-8 border"
  >
    +
  </button>
</div>
</div>

</div>
  <div className="flex gap-3 items-center">

    <button
  onClick={async () => {
    const next = !favorite;

    setFavorite(next);

    await saveCollection(
      selectedHomeCard.id,
      { favorite: next }
    );
  }}
  className={`
w-12
h-12
rounded-full
border-2
border-black
flex
items-center
justify-center
text-2xl
transition
${
favorite
? "bg-yellow-300"
: "bg-white"
}
`}
>
{favorite ? "★" : "☆"}
</button>

</div>

</div>

</div>

<div className="flex-1 min-w-0 order-none">

  {/* スマホ用 */}
<div className="md:hidden border border-gray-300 rounded-lg overflow-hidden text-[10px]">
  <div className="grid grid-cols-[95px_minmax(0,1fr)]">
      <div className="bg-gray-50 border-b border-r border-gray-300 px-3 py-2 font-medium">
        カードタイプ
      </div>
<div className="border-b border-gray-300 px-2 py-2 whitespace-nowrap">
  {selectedHomeCard?.card_type}
</div>

      <div className="bg-gray-50 border-b border-r border-gray-300 px-3 py-2 font-medium">
        国家
      </div>
<div className="border-b border-gray-300 px-2 py-2 whitespace-nowrap">
  {selectedHomeCard?.nation}
</div>

      <div className="bg-gray-50 border-b border-r border-gray-300 px-3 py-2 font-medium">
        種族
      </div>
<div className="border-b border-gray-300 px-2 py-2 whitespace-nowrap">
  {selectedHomeCard?.race}
</div>

      <div className="bg-gray-50 border-b border-r border-gray-300 px-3 py-2 font-medium">
        グレード
      </div>
<div className="border-b border-gray-300 px-2 py-2 whitespace-nowrap">
  {selectedHomeCard?.grade}
</div>

      <div className="bg-gray-50 border-b border-r border-gray-300 px-3 py-2 font-medium">
        パワー
      </div>
<div className="border-b border-gray-300 px-2 py-2 whitespace-nowrap">
  {selectedHomeCard?.power}
</div>

      <div className="bg-gray-50 border-b border-r border-gray-300 px-3 py-2 font-medium">
        クリティカル
      </div>
<div className="border-b border-gray-300 px-2 py-2 whitespace-nowrap">
  {selectedHomeCard?.critical}
</div>

      <div className="bg-gray-50 border-b border-r border-gray-300 px-3 py-2 font-medium">
        シールド
      </div>
<div className="border-b border-gray-300 px-2 py-2 whitespace-nowrap">
  {selectedHomeCard?.shield}
</div>

      <div className="bg-gray-50 border-b border-r border-gray-300 px-3 py-2 font-medium">
        アイコン
      </div>
<div className="border-b border-gray-300 px-2 py-2">
  {selectedHomeCard?.skill_icon
    ?.split("、")
    .map((icon: string, index: number) => (
      <div key={index} className="whitespace-nowrap">
        {icon}
      </div>
    ))}
</div>

      <div className="bg-gray-50 border-r border-gray-300 px-3 py-2 font-medium">
        トリガー
      </div>
<div className="px-2 py-2 whitespace-nowrap">
 {selectedHomeCard?.trigger_type?.replace(/\s*[＋+]\s*\d+/g, "")}
</div>

    </div>
  </div>

  {/* PC用 */}
  <div className="hidden md:block space-y-2 text-lg">

    <div>
      カードタイプ：
      {selectedHomeCard?.card_type}
    </div>

    <div>
      国家：
      {selectedHomeCard?.nation}
    </div>

    <div>
      種族：
      {selectedHomeCard?.race}
    </div>

    <div>
      グレード：
      {selectedHomeCard?.grade}
    </div>

    <div>
      パワー：
      {selectedHomeCard?.power}
    </div>

    <div>
      クリティカル：
      {selectedHomeCard?.critical}
    </div>

    <div>
      シールド：
      {selectedHomeCard?.shield}
    </div>

    <div>
      アイコン：
      {selectedHomeCard?.skill_icon}
    </div>

    <div>
      トリガー：
      {selectedHomeCard?.trigger_type}
    </div>

  </div>

</div>

</div>

<div className="mb-6 w-full basis-full md:basis-auto bg-gray-50 border border-gray-200 rounded-xl p-3">
<h2 className="text-base font-bold mb-2">
  能力テキスト
</h2>

<div
 className="border p-3 text-sm min-h-0 w-full bg-white rounded-lg md:min-h-[220px]"
  dangerouslySetInnerHTML={{
    __html: selectedHomeCard?.card_text || "",
  }}
/>
</div>

<div className="mb-0 w-full basis-full md:basis-auto bg-gray-50 border border-gray-200 rounded-xl p-3">
  <h2 className="text-lg font-bold mb-2">
    フレーバーテキスト
  </h2>

  <div
    className="border p-3 text-base min-h-[70px] w-full bg-white rounded-lg"
    dangerouslySetInnerHTML={{
      __html: selectedHomeCard?.flavor_text || "",
    }}
  />
</div>

<div className="w-full basis-full md:basis-auto mt-6 bg-gray-50 border border-gray-200 rounded-xl p-3">
  <h2 className="text-lg font-bold mb-2">
    イラストレーター
  </h2>

  <div className="border p-3 text-base w-full bg-white rounded-lg">
    {selectedHomeCard?.illustrator}
  </div>
</div>
  
<div className="mt-6 bg-gray-50 border border-gray-200 rounded-xl p-3">
<h2 className="text-lg font-bold mb-4">
  メモ
</h2>

<textarea
  rows={1}
  className="border p-2 w-full md:max-w-[800px] h-[38px] md:h-[120px] bg-white rounded-lg resize-none overflow-hidden"
  value={memo}
  onChange={async (e) => {
    const el = e.target;
    const value = el.value;
    setMemo(value);

    if (window.innerWidth < 768) {
      el.style.height = "38px";
      el.style.height = `${el.scrollHeight}px`;
    }

    await saveCollection(selectedHomeCard.id, { memo: value });
  }}
  onInput={(e) => {
    if (window.innerWidth < 768) {
      const el = e.currentTarget;
      el.style.height = "38px";
      el.style.height = `${el.scrollHeight}px`;
    }
  }}
/>
</div>
<div className="
mt-4
bg-white
rounded-xl
shadow
px-2
py-3
flex
items-center
justify-between
gap-2
flex md:hidden
">

<div className="flex gap-4 items-start">

<div className="flex flex-col items-center">

<h2 className="text-xs font-bold whitespace-nowrap mb-1">
所持枚数
</h2>

<div className="flex items-center gap-2">

      <button
  onClick={async () => {

    const newCount =
      Math.max(
        0,
        ownedCount - 1
      );

    setOwnedCount(newCount);

    await saveCollection(
      selectedHomeCard.id,
      {
        owned_count: newCount,
      }
    );

  }}
  className="w-8 h-8 border"
>
  -
</button>

<div className="font-bold w-5 text-center text-sm">
  {ownedCount}
</div>

      <button
  onClick={async () => {

    const newCount =
      ownedCount + 1;

    setOwnedCount(newCount);

    await saveCollection(
      selectedHomeCard.id,
      {
        owned_count: newCount,
      }
    );

  }}
  className="w-8 h-8 border"
>
  +
</button>
</div>
</div>

<div className="flex flex-col items-center">

<h2 className="text-xs font-bold whitespace-nowrap mb-1">
不足枚数
</h2>

<div className="flex items-center gap-2">

  <button
    onClick={async () => {

      const newCount =
        Math.max(
          0,
          shortageCount - 1
        );

      setShortageCount(newCount);

      await saveCollection(
        selectedHomeCard.id,
        {
          shortage_count: newCount,
        }
      );

    }}
    className="w-8 h-8 border"
  >
    -
  </button>

<div className="font-bold w-5 text-center text-sm">
  {shortageCount}
</div>

  <button
    onClick={async () => {

      const newCount =
        shortageCount + 1;

      setShortageCount(newCount);

      await saveCollection(
        selectedHomeCard.id,
        {
          shortage_count: newCount,
        }
      );

    }}
    className="w-8 h-8 border"
  >
    +
  </button>
</div>
</div>

</div>
  <div className="flex gap-3 items-center">

<div className="fixed bottom-6 right-6 z-50 flex items-center md:hidden">

<button
  onClick={async () => {
    const next = !favorite;
    setFavorite(next);
    await saveCollection(selectedHomeCard.id, { favorite: next });
  }}
  className={`
    w-12 h-12 rounded-full
    border-2 border-black
    flex items-center justify-center text-2xl
    transition
    ${favorite ? "text-yellow-400" : "text-white"}
  `}
  style={{
    background: "rgba(80, 80, 80, 0.60)",
    border: "1px solid rgba(255,255,255,0.18)",
    boxShadow: "0 2px 10px rgba(0,0,0,0.18)",
  }}
>
  {favorite ? "★" : "☆"}
</button>

</div>

</div>
</div>

<div className="mt-8 pb-16">
<div className="flex items-center gap-2 mb-4">
  <h2 className="text-2xl font-bold">
    ショップリンク
  </h2>

  <button
    type="button"
    onClick={() => setShowShopPrices(!showShopPrices)}
    className="text-xl"
  >
    🔽
  </button>
</div>

 <div className="grid grid-cols-2 md:grid-cols-2 gap-2 w-full md:max-w-[800px]">

    <div className="flex flex-col gap-1">
      <button
        onClick={() => window.open(`https://dorasuta.jp/vanguard/product-list?kw=${encodedCardName}`, "_blank")}
        className="bg-slate-900 text-white py-2 rounded text-sm"
      >
        ドラスタ
      </button>
      {showShopPrices && (
        <input type="text" inputMode="numeric" pattern="[0-9]*" value={shopPrices[0] ?? ""} onChange={async (e) => {
  const value = e.target.value.replace(/[^0-9]/g, "");
  const nextPrices = { ...shopPrices, 0: value };
  setShopPrices(nextPrices);
  await saveCollection(selectedHomeCard.id, { shop_prices: nextPrices });
}} placeholder="価格" className="border rounded px-2 py-1 text-center w-full" />
      )}
    </div>

    <div className="flex flex-col gap-1">
      <button
        onClick={() => window.open(`https://www.cardrush-vanguard.jp/phone/product-list?search_tmp=検索&keyword=${encodedCardName}&Submit=検索`, "_blank")}
        className="bg-slate-900 text-white py-2 rounded text-sm"
      >
        カードラッシュ
      </button>
      {showShopPrices && (
        <input type="text" inputMode="numeric" pattern="[0-9]*" value={shopPrices[1] ?? ""} onChange={async (e) => {
  const value = e.target.value.replace(/[^0-9]/g, "");
  const nextPrices = { ...shopPrices, 1: value };
  setShopPrices(nextPrices);
  await saveCollection(selectedHomeCard.id, { shop_prices: nextPrices });
}} placeholder="価格" className="border rounded px-2 py-1 text-center w-full" />
      )}
    </div>

    <div className="flex flex-col gap-1">
      <button
        onClick={() => window.open(`https://www.torecolo.jp/shop/goods/search.aspx?search=x&ct2=1050&keyword=${encodedCardName}`, "_blank")}
        className="bg-slate-900 text-white py-2 rounded text-sm"
      >
        トレコロ
      </button>
      {showShopPrices && (
        <input type="text" inputMode="numeric" pattern="[0-9]*" value={shopPrices[2] ?? ""} onChange={async (e) => {
  const value = e.target.value.replace(/[^0-9]/g, "");
  const nextPrices = { ...shopPrices, 2: value };
  setShopPrices(nextPrices);
  await saveCollection(selectedHomeCard.id, { shop_prices: nextPrices });
}} placeholder="価格" className="border rounded px-2 py-1 text-center w-full" />
      )}
    </div>

    <div className="flex flex-col gap-1">
      <button
        onClick={() => window.open(`https://193tcg.com/products/list?category_id=2&name=${encodedCardName}`, "_blank")}
        className="bg-slate-900 text-white py-2 rounded text-sm"
      >
        193
      </button>
      {showShopPrices && (
        <input type="text" inputMode="numeric" pattern="[0-9]*" value={shopPrices[3] ?? ""} onChange={async (e) => {
  const value = e.target.value.replace(/[^0-9]/g, "");
  const nextPrices = { ...shopPrices, 3: value };
  setShopPrices(nextPrices);
  await saveCollection(selectedHomeCard.id, { shop_prices: nextPrices });
}} placeholder="価格" className="border rounded px-2 py-1 text-center w-full" />
      )}
    </div>

    <div className="flex flex-col gap-1">
      <button
        onClick={() => window.open(`https://www.c-labo-online.jp/product-list?keyword=${encodedCardName}`, "_blank")}
        className="bg-slate-900 text-white py-2 rounded text-sm"
      >
        カードラボ
      </button>
      {showShopPrices && (
        <input type="text" inputMode="numeric" pattern="[0-9]*" value={shopPrices[4] ?? ""} onChange={async (e) => {
  const value = e.target.value.replace(/[^0-9]/g, "");
  const nextPrices = { ...shopPrices, 4: value };
  setShopPrices(nextPrices);
  await saveCollection(selectedHomeCard.id, { shop_prices: nextPrices });
}} placeholder="価格" className="border rounded px-2 py-1 text-center w-full" />
      )}
    </div>

    <div className="flex flex-col gap-1">
      <button
        onClick={() => window.open(`https://olta-tcg.com/VG/product/list?keyword=${encodedCardName}`, "_blank")}
        className="bg-slate-900 text-white py-2 rounded text-sm"
      >
        オルタ
      </button>
      {showShopPrices && (
        <input type="text" inputMode="numeric" pattern="[0-9]*" value={shopPrices[5] ?? ""} onChange={async (e) => {
  const value = e.target.value.replace(/[^0-9]/g, "");
  const nextPrices = { ...shopPrices, 5: value };
  setShopPrices(nextPrices);
  await saveCollection(selectedHomeCard.id, { shop_prices: nextPrices });
}} placeholder="価格" className="border rounded px-2 py-1 text-center w-full" />
      )}
    </div>

    <div className="flex flex-col gap-1">
      <button
        onClick={() => window.open(`https://www.bigweb.co.jp/ja/products/vg/list?name=${encodedCardName}&is_box=0&is_supply=0&is_purchase=0`, "_blank")}
        className="bg-slate-900 text-white py-2 rounded text-sm"
      >
        BIGWEB
      </button>
      {showShopPrices && (
        <input type="text" inputMode="numeric" pattern="[0-9]*" value={shopPrices[6] ?? ""} onChange={async (e) => {
  const value = e.target.value.replace(/[^0-9]/g, "");
  const nextPrices = { ...shopPrices, 6: value };
  setShopPrices(nextPrices);
  await saveCollection(selectedHomeCard.id, { shop_prices: nextPrices });
}} placeholder="価格" className="border rounded px-2 py-1 text-center w-full" />
      )}
    </div>

<div className="flex flex-col gap-1">
  <button
    onClick={() => window.open(
      `https://masters-square-cards.com/search?q=__ms_literal_v2__&type=product&ms_search=paged1&ms_words=${encodedCardName}&ms_scope=vanguard`,
      "_blank"
    )}
    className="bg-slate-900 text-white py-2 rounded text-sm"
  >
    マスターズスクウェア
  </button>
      {showShopPrices && (
        <input type="text" inputMode="numeric" pattern="[0-9]*" value={shopPrices[7] ?? ""} onChange={async (e) => {
  const value = e.target.value.replace(/[^0-9]/g, "");
  const nextPrices = { ...shopPrices, 7: value };
  setShopPrices(nextPrices);
  await saveCollection(selectedHomeCard.id, { shop_prices: nextPrices });
}} placeholder="価格" className="border rounded px-2 py-1 text-center w-full" />
      )}
    </div>

    <div className="flex flex-col gap-1">
      <button
        onClick={() => window.open(`https://www.hikahako.com/products/list?name=${encodedCardName}`, "_blank")}
        className="bg-slate-900 text-white py-2 rounded text-sm"
      >
        光のハコ舟
      </button>
      {showShopPrices && (
        <input type="text" inputMode="numeric" pattern="[0-9]*" value={shopPrices[8] ?? ""} onChange={async (e) => {
  const value = e.target.value.replace(/[^0-9]/g, "");
  const nextPrices = { ...shopPrices, 8: value };
  setShopPrices(nextPrices);
  await saveCollection(selectedHomeCard.id, { shop_prices: nextPrices });
}} placeholder="価格" className="border rounded px-2 py-1 text-center w-full" />
      )}
    </div>

    <div className="flex flex-col gap-1">
      <button
        onClick={() => window.open(`https://shopmanzokuya.com/products/list?name=${encodedCardName}`, "_blank")}
        className="bg-slate-900 text-white py-2 rounded text-sm"
      >
        まんぞく屋
      </button>
      {showShopPrices && (
        <input type="text" inputMode="numeric" pattern="[0-9]*" value={shopPrices[9] ?? ""} onChange={async (e) => {
  const value = e.target.value.replace(/[^0-9]/g, "");
  const nextPrices = { ...shopPrices, 9: value };
  setShopPrices(nextPrices);
  await saveCollection(selectedHomeCard.id, { shop_prices: nextPrices });
}} placeholder="価格" className="border rounded px-2 py-1 text-center w-full" />
      )}
    </div>

    <div className="flex flex-col gap-1">
      <button
        onClick={() => window.open(`https://www.advantagetcg.jp/phone/product-list?keyword=${encodedCardName}&Submit=検索`, "_blank")}
        className="bg-slate-900 text-white py-2 rounded text-sm"
      >
        アドバンテージ
      </button>
      {showShopPrices && (
        <input type="text" inputMode="numeric" pattern="[0-9]*" value={shopPrices[10] ?? ""} onChange={async (e) => {
  const value = e.target.value.replace(/[^0-9]/g, "");
  const nextPrices = { ...shopPrices, 10: value };
  setShopPrices(nextPrices);
  await saveCollection(selectedHomeCard.id, { shop_prices: nextPrices });
}} placeholder="価格" className="border rounded px-2 py-1 text-center w-full" />
      )}
    </div>

    <div className="flex flex-col gap-1">
      <button
        onClick={() => window.open(`https://www.amenitydream.com/phone/product-list?keyword=${encodedCardName}&Submit=検索`, "_blank")}
        className="bg-slate-900 text-white py-2 rounded text-sm"
      >
        アメニティドリーム
      </button>
      {showShopPrices && (
        <input type="text" inputMode="numeric" pattern="[0-9]*" value={shopPrices[11] ?? ""} onChange={async (e) => {
  const value = e.target.value.replace(/[^0-9]/g, "");
  const nextPrices = { ...shopPrices, 11: value };
  setShopPrices(nextPrices);
  await saveCollection(selectedHomeCard.id, { shop_prices: nextPrices });
}} placeholder="価格" className="border rounded px-2 py-1 text-center w-full" />
      )}
    </div>

    <div className="flex flex-col gap-1">
      <button
        onClick={() => window.open(`https://www.manasource.net/product-list?keyword=${encodedCardName}`, "_blank")}
        className="bg-slate-900 text-white py-2 rounded text-sm"
      >
        マナソース
      </button>
      {showShopPrices && (
        <input type="text" inputMode="numeric" pattern="[0-9]*" value={shopPrices[12] ?? ""} onChange={async (e) => {
  const value = e.target.value.replace(/[^0-9]/g, "");
  const nextPrices = { ...shopPrices, 12: value };
  setShopPrices(nextPrices);
  await saveCollection(selectedHomeCard.id, { shop_prices: nextPrices });
}} placeholder="価格" className="border rounded px-2 py-1 text-center w-full" />
      )}
    </div>

    <div className="flex flex-col gap-1">
      <button
        onClick={() => window.open(`https://www.ryuunoshippo4.com/product-list?search_tmp=検索&keyword=${encodedCardName}&Submit=検索`, "_blank")}
        className="bg-slate-900 text-white py-2 rounded text-sm"
      >
        竜のしっぽ
      </button>
      {showShopPrices && (
        <input type="text" inputMode="numeric" pattern="[0-9]*" value={shopPrices[13] ?? ""} onChange={async (e) => {
  const value = e.target.value.replace(/[^0-9]/g, "");
  const nextPrices = { ...shopPrices, 13: value };
  setShopPrices(nextPrices);
  await saveCollection(selectedHomeCard.id, { shop_prices: nextPrices });
}} placeholder="価格" className="border rounded px-2 py-1 text-center w-full" />
      )}
    </div>

    <div className="flex flex-col gap-1">
      <button
        onClick={() => window.open(`https://pao-onlineshop.com/view/search?search_keyword=${encodedCardName}`, "_blank")}
        className="bg-slate-900 text-white py-2 rounded text-sm"
      >
        PAO
      </button>
      {showShopPrices && (
        <input type="text" inputMode="numeric" pattern="[0-9]*" value={shopPrices[14] ?? ""} onChange={async (e) => {
  const value = e.target.value.replace(/[^0-9]/g, "");
  const nextPrices = { ...shopPrices, 14: value };
  setShopPrices(nextPrices);
  await saveCollection(selectedHomeCard.id, { shop_prices: nextPrices });
}} placeholder="価格" className="border rounded px-2 py-1 text-center w-full" />
      )}
    </div>

    <div className="flex flex-col gap-1">
      <button
        onClick={() => window.open(`https://www.tcgshop-noah.net/product-list?search_tmp=検索&keyword=${encodedCardName}&Submit=検索`, "_blank")}
        className="bg-slate-900 text-white py-2 rounded text-sm"
      >
        ノア
      </button>
      {showShopPrices && (
        <input type="text" inputMode="numeric" pattern="[0-9]*" value={shopPrices[15] ?? ""} onChange={async (e) => {
  const value = e.target.value.replace(/[^0-9]/g, "");
  const nextPrices = { ...shopPrices, 15: value };
  setShopPrices(nextPrices);
  await saveCollection(selectedHomeCard.id, { shop_prices: nextPrices });
}} placeholder="価格" className="border rounded px-2 py-1 text-center w-full" />
      )}
    </div>

    <div className="flex flex-col gap-1">
      <button
        onClick={() => window.open(`https://yuyu-tei.jp/sell/vg/s/search?search_word=${encodedCardName}`, "_blank")}
        className="bg-slate-900 text-white py-2 rounded text-sm"
      >
        遊々亭
      </button>
      {showShopPrices && (
        <input type="text" inputMode="numeric" pattern="[0-9]*" value={shopPrices[16] ?? ""} onChange={async (e) => {
  const value = e.target.value.replace(/[^0-9]/g, "");
  const nextPrices = { ...shopPrices, 16: value };
  setShopPrices(nextPrices);
  await saveCollection(selectedHomeCard.id, { shop_prices: nextPrices });
}} placeholder="価格" className="border rounded px-2 py-1 text-center w-full" />
      )}
    </div>

    <div className="flex flex-col gap-1">
      <button
        onClick={() => window.open(`https://www.van-happy.com/view/search?search_keyword=${encodedCardName}`, "_blank")}
        className="bg-slate-900 text-white py-2 rounded text-sm"
      >
        ヴァンハッピー
      </button>
      {showShopPrices && (
        <input type="text" inputMode="numeric" pattern="[0-9]*" value={shopPrices[17] ?? ""} onChange={async (e) => {
  const value = e.target.value.replace(/[^0-9]/g, "");
  const nextPrices = { ...shopPrices, 17: value };
  setShopPrices(nextPrices);
  await saveCollection(selectedHomeCard.id, { shop_prices: nextPrices });
}} placeholder="価格" className="border rounded px-2 py-1 text-center w-full" />
      )}
    </div>

    <div className="flex flex-col gap-1">
      <button
        onClick={() => window.open(`https://www.tcgmp.jp/s/product/?prc_id=5&prg_id=9&word=${encodedCardName}`, "_blank")}
        className="bg-slate-900 text-white py-2 rounded text-sm"
      >
        トレマ
      </button>
      {showShopPrices && (
        <input type="text" inputMode="numeric" pattern="[0-9]*" value={shopPrices[18] ?? ""} onChange={async (e) => {
  const value = e.target.value.replace(/[^0-9]/g, "");
  const nextPrices = { ...shopPrices, 18: value };
  setShopPrices(nextPrices);
  await saveCollection(selectedHomeCard.id, { shop_prices: nextPrices });
}} placeholder="価格" className="border rounded px-2 py-1 text-center w-full" />
      )}
    </div>

    <div className="flex flex-col gap-1">
      <button
        onClick={() => window.open(`https://fullahead-vg.com/shop/shopbrand.html?search=${encodedCardName}`, "_blank")}
        className="bg-slate-900 text-white py-2 rounded text-sm"
      >
        フルアヘッド
      </button>
      {showShopPrices && (
        <input type="text" inputMode="numeric" pattern="[0-9]*" value={shopPrices[19] ?? ""} onChange={async (e) => {
  const value = e.target.value.replace(/[^0-9]/g, "");
  const nextPrices = { ...shopPrices, 19: value };
  setShopPrices(nextPrices);
  await saveCollection(selectedHomeCard.id, { shop_prices: nextPrices });
}} placeholder="価格" className="border rounded px-2 py-1 text-center w-full" />
      )}
    </div>

    <div className="flex flex-col gap-1">
      <button
        onClick={() => window.open(`https://jp.mercari.com/search?keyword=${encodedCardName}`, "_blank")}
        className="bg-slate-900 text-white py-2 rounded text-sm"
      >
        メルカリ
      </button>
      {showShopPrices && (
        <input type="text" inputMode="numeric" pattern="[0-9]*" value={shopPrices[20] ?? ""} onChange={async (e) => {
  const value = e.target.value.replace(/[^0-9]/g, "");
  const nextPrices = { ...shopPrices, 20: value };
  setShopPrices(nextPrices);
  await saveCollection(selectedHomeCard.id, { shop_prices: nextPrices });
}} placeholder="価格" className="border rounded px-2 py-1 text-center w-full" />
      )}
    </div>

  </div>
</div>

<FloatingBackButton
  onClick={() => {
    if (homeDetailFrom === "favorite") {
      setActiveTab("favorite");
    } else if (homeDetailFrom === "wanted") {
      setActiveTab("wanted");
    } else {
      setActiveTab("home");
    }

    setHomeView(homeDetailFrom);
    setSelectedHomeCard(null);

    window.scrollTo({
      top: 0,
      behavior: "instant",
    });
  }}
/>

</>
)}

{user &&
role === "admin" &&
activeTab === "manage" && (

<>

{manageView === "manage1" && (
<>
<div className="flex flex-col md:flex-row gap-6">

<div className="order-2 md:order-1 w-full md:w-[850px]">
  <h2 className="text-2xl font-bold mb-4">
  登録済み商品
</h2>
<div className="mb-4 space-y-2">

<input
  className="border p-2 w-full"
  placeholder="商品コード検索"
  value={productCodeSearch}
  onChange={(e) => setProductCodeSearch(e.target.value)}
/>

<input
  className="border p-2 w-full"
  placeholder="商品名検索"
  value={productNameSearch}
  onChange={(e) => setProductNameSearch(e.target.value)}
/>

</div>

<div className="space-y-2 max-h-[650px] overflow-y-auto border p-2 w-full md:w-[850px]">

{products
.filter((product) => {
  const codeMatch =
    product.product_code
      ?.toLowerCase()
      .includes(productCodeSearch.toLowerCase());

  const nameMatch =
    product.product_name
      ?.toLowerCase()
      .includes(productNameSearch.toLowerCase());

  return codeMatch && nameMatch;
})
.map((product) => (
      <div
        key={product.id}
        className="border p-2 rounded"
      >
        <div>
          {product.product_code}
          {" | "}
          {product.product_name}
        </div>

        <div>
          通常：
          {product.normal_rarity}
        </div>

        <div>
          パラレル：
          {product.parallel_rarity}
        </div>
        <button
  
  onClick={() => moveProductUp(product)}
  className="border px-3 py-1 mt-2"
>
  ↑
</button>

<button
  onClick={() => moveProductDown(product)}
  className="border px-3 py-1 mt-2 ml-2"
>
  ↓
</button>

<button
  onClick={() => editProduct(product)}
  className="border px-3 py-1 mt-2 ml-2"
>
  編集
</button>

<button
  onClick={() =>
    autoImportCards(product)
  }
  className="border px-3 py-1 mt-2 ml-2"
>
  自動取得
</button>

<button
className="border px-3 py-1 mt-2 ml-2"
onClick={() => saveImagesToStorage(product)}
>
Storageへ保存
</button>

<button
  onClick={() => deleteStorageImages(product)}
  className="border px-3 py-1 mt-2 ml-2"
>
  画像(R2)削除
</button>

<button
  onClick={() =>
    setShowStorageStatus((prev) => ({
      ...prev,
      [product.id]: !prev[product.id],
    }))
  }
  className="ml-2 border px-3 py-1 rounded"
>
  {showStorageStatus[product.id] ? "▲" : "▼"}
</button>

<button
  onClick={() => deleteProduct(product.id)}
  className="border px-3 py-1 ml-2"
>
  削除
</button>

{showStorageStatus[product.id] && (
  <div className="mt-2 rounded border bg-gray-50 p-3 text-sm">

    <div className="font-bold mb-2">
      Storage画像
    </div>

    <div>
      保存済み：
      <span className="font-bold text-green-600">
        {storageResults[product.id].saved}
      </span>
      {" / "}
      {storageResults[product.id].total}
    </div>

    <div>
      スキップ：
      {storageResults[product.id].skip}
    </div>

    <div>
      失敗：
      {storageResults[product.id].failed}
    </div>

  </div>
)}

{importResults[product.id] && (
  <div className="mt-3 rounded border bg-green-50 p-3">

    <div className="font-bold text-lg mb-2">
      更新結果
    </div>

    <div>追加：{importResults[product.id].insert}件</div>

    <div>更新：{importResults[product.id].update}件</div>

    <div>スキップ：{importResults[product.id].skip}件</div>

  </div>
)}


      </div>
   ))}
</div>
</div>

<div className="order-1 md:order-2 w-full md:w-[500px]">

<h2 className="text-2xl font-bold mb-4">
  商品編集
</h2>
<input
          className="border p-2 w-full"
          placeholder="商品コード"
          value={productCode}
          onChange={(e) => setProductCode(e.target.value)}
        />

        <input
          className="border p-2 w-full"
          placeholder="商品名"
          value={productName}
          onChange={(e) => setProductName(e.target.value)}
        />

        <input
          className="border p-2 w-full"
          placeholder="通常レアリティ"
          value={normalRarity}
          onChange={(e) => setNormalRarity(e.target.value)}
        />

        <input
          className="border p-2 w-full"
          placeholder="パラレル"
          value={parallelRarity}
          onChange={(e) => setParallelRarity(e.target.value)}
        />

        <input
         className="border p-2 w-full"
         placeholder="公式URL"
         value={officialUrl}
         onChange={(e) => setOfficialUrl(e.target.value)}
        />

        <div className="flex gap-2 mt-2">

<button
  onClick={saveProduct}
  className="bg-blue-600 text-white px-4 py-2 rounded"
>
  {editingProductId ? "商品更新" : "商品追加"}
</button>

<button
  onClick={resetProductForm}
  className="bg-gray-500 text-white px-4 py-2 rounded"
>
  リセット
</button>

</div>

{role === "admin" && (
  <div className="mt-4 border rounded-lg p-4 bg-gray-50">
    <div className="font-bold mb-2">
      画像表示方式
    </div>
    <div className="text-sm text-gray-600 mb-3">
  現在：{imageMode === "storage" ? "Storage画像" : "URL画像"}
</div>

    <div className="flex gap-2">
      <button
        onClick={() => setImageMode("storage")}
        className={`px-3 py-2 border rounded ${
          imageMode === "storage"
            ? "bg-blue-600 text-white"
            : "bg-white text-black"
        }`}
      >
        Storage画像
      </button>

      <button
        onClick={() => setImageMode("url")}
        className={`px-3 py-2 border rounded ${
          imageMode === "url"
            ? "bg-blue-600 text-white"
            : "bg-white text-black"
        }`}
      >
        URL画像
      </button>
    </div>
  </div>
)}

</div>

</div>

<div className="mt-10">
  <div className="flex items-center gap-3 mb-4">
    <h2 className="text-2xl font-bold">
      カード管理
    </h2>

    <button
      type="button"
      className={`border px-3 py-1 ${
        confirmCardDelete
          ? "bg-gray-500 text-white"
          : "bg-white text-black"
      }`}
      onClick={() => setConfirmCardDelete((prev) => !prev)}
    >
      削除確認：{confirmCardDelete ? "ON" : "OFF"}
    </button>
  </div>
  <select
  className="border p-2 w-full max-w-xl"
  value={selectedProductId}
  onChange={(e) => {
    const productId = e.target.value;

    setSelectedProductId(productId);

    loadCards(productId);

    const selectedProduct = products.find(
      (p) => String(p.id) === productId
    );

    if (selectedProduct) {
      const normal =
        selectedProduct.normal_rarity
          ?.split(",")
          .map((r: string) => r.trim())
          .filter(Boolean) || [];

      const parallel =
        selectedProduct.parallel_rarity
          ?.split(",")
          .map((r: string) => r.trim())
          .filter(Boolean) || [];

      setRarityList(
        [...new Set([...normal, ...parallel])]
      );
    } else {
      setRarityList([]);
    }
  }}
>
    <option value="">
  商品を選択してください
</option>

    {products.map((product) => (
      <option
        key={product.id}
        value={product.id}
      >
        {product.product_code}
        {" | "}
        {product.product_name}
      </option>
    ))}
  </select>
   <input
  className="border p-2 w-full max-w-xl mb-2"
  placeholder="カード番号検索"
  value={searchNo}
  onChange={(e) => setSearchNo(e.target.value)}
/>

<input
  className="border p-2 w-full max-w-xl mb-4"
  placeholder="カード名検索"
  value={searchName}
  onChange={(e) => setSearchName(e.target.value)}
/>
<div className="flex gap-2 mb-4">

  <select
    className="border p-2 w-full max-w-xl"
    value={searchRarity}
    onChange={(e) => setSearchRarity(e.target.value)}
  >
    <option value="">
      全レアリティ
    </option>

    {rarityList.map((rarity) => (
      <option
        key={rarity}
        value={rarity}
      >
        {rarity}
      </option>
    ))}
  </select>

  <select
    className="border p-2 w-full max-w-xl"
    value={manageSearchNation}
    onChange={(e) => setManageSearchNation(e.target.value)}
  >
    <option value="">
      全国家
    </option>

    {nationList.map((nation) => (
      <option
        key={nation}
        value={nation}
      >
        {nation}
      </option>
    ))}
  </select>

</div>
 <div className="flex flex-col md:flex-row gap-4 mt-4">
  
  <div className="order-2 md:order-1 w-full md:w-[500px] h-[500px] overflow-y-scroll border">

{!selectedProductId && (
  <div className="p-4 text-center text-gray-500">
    商品を選択してください
  </div>
)}

{cards
  .filter((card) => {
    if (!selectedProductId) return false;
const noMatch =
  searchNo === "" ||
  card.card_no
    ?.toLowerCase()
    .includes(searchNo.toLowerCase());

const nameMatch =
  searchName === "" ||
  card.card_name
    ?.toLowerCase()
    .includes(searchName.toLowerCase());

const rarityMatch =
  searchRarity === "" ||
  card.rarity === searchRarity;

const nationMatch =
  manageSearchNation === "" ||
  card.nation === manageSearchNation;

return noMatch && nameMatch && rarityMatch && nationMatch;
    })
    .map((card) => {

return (

<div
  key={card.id}
  className="border p-1 rounded cursor-pointer mb-1"
  onClick={() => {
    setEditingId(card.id);
    setCardNo(card.card_no || "");
    setCardName(card.card_name || "");
    setRarity(card.rarity || "");
    setImageUrl(card.image_url || "");
    setCardType(card.card_type || "");
    setNation(card.nation || "");
    setRace(card.race || "");
    setGrade(card.grade?.toString() || "");
    setPower(card.power?.toString() || "");
    setCritical(card.critical?.toString() || "");
    setShield(card.shield?.toString() || "");
    setSkillIcon(card.skill_icon || "");
    setCardText(card.card_text || "");
    setFlavorText(card.flavor_text || "");
    setTriggerType(card.trigger_type || "");
    setIllustrator(card.illustrator || "");
  }}
>

  <div className="flex items-start gap-2">
  {getCardImage(card) ? (
  <img
    src={getCardImage(card)}
    alt={card.card_name}
    className="w-14 h-20 object-cover border"
  />
) : (
  <div className="w-14 h-20 border flex items-center justify-center text-xs">
    No Image
  </div>
)}

  <div>
  <div className="flex items-center gap-4">
  <div className="font-bold">
    {card.card_no}
  </div>

  <div>
    {card.card_name}
  </div>
</div>

<div className="text-sm">
  レアリティ：{card.rarity}
</div>

<div className="flex gap-1 mt-1">

  <button
  onClick={async (e) => {
    e.stopPropagation();

    const currentIndex = cards.findIndex(
      (c) => c.id === card.id
    );

    if (currentIndex === 0) return;

    const targetCard =
      cards[currentIndex - 1];

    await moveCard(
      card.id,
      targetCard.id,
      card.sort_order,
      targetCard.sort_order
    );
  }}
  className="border px-2 py-0.5 text-sm"
>
  ↑
</button>

  <button
  onClick={async (e) => {
    e.stopPropagation();

    const currentIndex = cards.findIndex(
      (c) => c.id === card.id
    );

    if (
      currentIndex === cards.length - 1
    )
      return;

    const targetCard =
      cards[currentIndex + 1];

    await moveCard(
      card.id,
      targetCard.id,
      card.sort_order,
      targetCard.sort_order
    );
  }}
  className="border px-2 py-0.5 text-sm"
>
  ↓
</button>

  <button
  onClick={(e) => {
    e.stopPropagation();

    setEditingId(card.id);
    setCardNo(card.card_no || "");
    setCardName(card.card_name || "");
    setRarity(card.rarity || "");
    setImageUrl(card.image_url || "");
    setCardType(card.card_type || "");
    setNation(card.nation || "");
    setRace(card.race || "");
    setGrade(card.grade?.toString() || "");
    setPower(card.power?.toString() || "");
    setCritical(card.critical?.toString() || "");
    setShield(card.shield?.toString() || "");
    setSkillIcon(card.skill_icon || "");
    setCardText(card.card_text || "");
    setFlavorText(card.flavor_text || "");
    setTriggerType(card.trigger_type || "");
    setIllustrator(card.illustrator || "");

    window.scrollTo({
      top: document.body.scrollHeight,
      behavior: "smooth",
    });
  }}
  className="border px-2 py-0.5 text-sm"
>
  編集
</button>

  <button
    onClick={(e) => {
      e.stopPropagation();
      deleteCard(card.id);
    }}
    className="border px-2 py-0.5 text-sm"
  >
    削除
  </button>

</div>
</div>


  
 </div>
</div>

);
})}

</div>
  <div className="order-1 md:order-2 w-full max-w-4xl">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
  <select
  className="border p-2 w-full"
  value={selectedProductId}
  onChange={(e) =>
    setSelectedProductId(e.target.value)
  }
>
  <option value="">
    商品を選択してください
  </option>

  {products.map((product) => (
    <option
      key={product.id}
      value={product.id}
    >
      {product.product_code}
      {" | "}
      {product.product_name}
    </option>
  ))}
</select>
<input className="border p-2 w-full" placeholder="グレード" value={grade} onChange={(e) => setGrade(e.target.value)} />

<input className="border p-2 w-full" placeholder="カード番号" value={cardNo} onChange={(e) => setCardNo(e.target.value)} />

<input className="border p-2 w-full" placeholder="パワー" value={power} onChange={(e) => setPower(e.target.value)} />

<input className="border p-2 w-full" placeholder="カード名" value={cardName} onChange={(e) => setCardName(e.target.value)} />

<input className="border p-2 w-full" placeholder="クリティカル" value={critical} onChange={(e) => setCritical(e.target.value)} />

<input className="border p-2 w-full" placeholder="レアリティ" value={rarity} onChange={(e) => setRarity(e.target.value)} />

<input className="border p-2 w-full" placeholder="シールド" value={shield} onChange={(e) => setShield(e.target.value)} />

<input className="border p-2 w-full" placeholder="カードタイプ" value={cardType} onChange={(e) => setCardType(e.target.value)} />

<input className="border p-2 w-full" placeholder="その他アイコン" value={skillIcon} onChange={(e) => setSkillIcon(e.target.value)} />

<input className="border p-2 w-full" placeholder="国家" value={nation} onChange={(e) => setNation(e.target.value)} />

<input className="border p-2 w-full" placeholder="画像URL"value={imageUrl}onChange={(e) =>setImageUrl(e.target.value)}/>

<input className="border p-2 w-full" placeholder="種族" value={race} onChange={(e) => setRace(e.target.value)} />

<input type="file"accept="image/*"className="border p-2 w-full"onChange={(e) => {if (e.target.files?.[0]) {setImageFile(e.target.files[0]);}}}/>

<input className="border p-2 w-full"placeholder="トリガー種類"value={triggerType}onChange={(e) => setTriggerType(e.target.value)} />

<input className="border p-2 w-full"placeholder="イラストレーター"value={illustrator}onChange={(e) => setIllustrator(e.target.value)}/>

<div className="md:col-span-2">
  <textarea className="border p-2 w-full h-32" placeholder="能力テキスト" value={cardText} onChange={(e) => setCardText(e.target.value)} />
</div>

<div className="md:col-span-2">
  <textarea className="border p-2 w-full h-24" placeholder="フレーバーテキスト" value={flavorText} onChange={(e) => setFlavorText(e.target.value)} />
</div>

</div>

<div className="flex flex-col md:flex-row gap-2 mt-4">

<button
  onClick={saveCard}
  className="bg-green-600 text-white px-4 py-2 rounded"
>
  {editingId ? "カード更新" : "カード追加"}
</button>

<button
  onClick={() => {
    setEditingId(null);
    setCardNo("");
    setCardName("");
    setRarity("");
    setImageUrl("");
    setImageFile(null);
    setSearchNation("");
  }}
  className="bg-gray-500 text-white px-4 py-2 rounded h-12"
>
  リセット
</button>

</div>

</div>

</div>
</div>

</>

)}
{manageView === "manage2" && (
  <div className="p-6">
    <div className="flex flex-wrap gap-3">
      <button
        onClick={() => setManageView("limitCards")}
        className="w-[calc(33.333%-0.5rem)] aspect-[3/4] md:w-[260px] md:h-[180px] md:aspect-auto bg-white text-black border rounded-lg font-bold flex itflex flex-col items-center justify-centerems-center justify-center text-lg"
>
<span className="whitespace-nowrap">制限カード</span>
<span>管理</span>
</button>

<button
  onClick={() => {
setTemporaryImageFiles([]);
setTemporaryImagePreviews([]);
    setManageView("temporaryCards");
    loadTemporaryCards();
  }}
  className="w-[calc(33.333%-0.5rem)] aspect-[3/4] md:w-[260px] md:h-[180px] md:aspect-auto bg-white text-black border rounded-lg font-bold flex items-center justify-center text-lg"
>
  仮カード登録
</button>

</div>
</div>
)}

{manageView === "temporaryCards" && (
  <div className="p-6">
    <h2 className="text-2xl font-bold mb-6">仮カード登録</h2>

    <div className="flex items-center gap-3 mb-6">
<input
  type="file"
  accept="image/*"
  multiple
  onChange={(e) => {
    const files = Array.from(e.target.files || []);
    setTemporaryImageFiles(files);
    setTemporaryImagePreviews(
      files.map((file) => URL.createObjectURL(file))
    );
  }}
  className="w-0 min-w-0 flex-1 border bg-white p-2 text-sm"
/>
      <button
        onClick={saveTemporaryCard}
        disabled={temporaryImageFiles.length === 0 || savingTemporaryCard}
        className="bg-green-600 text-white px-4 py-2 rounded disabled:opacity-50"
      >
        {savingTemporaryCard ? "登録中..." : "画像を登録"}
      </button>

    </div>


{temporaryImagePreviews.length > 0 && (
  <div className="mb-6">
    <p className="font-bold mb-2">
      選択した画像：{temporaryImagePreviews.length}枚
    </p>
    <div className="flex flex-wrap gap-3">
      {temporaryImagePreviews.map((preview, index) => (
        <img
          key={preview}
          src={preview}
          alt={`仮カード ${index + 1}`}
          className="w-24 border rounded"
        />
      ))}
    </div>
  </div>
)}

<div className="flex items-center justify-between gap-2 mb-3">
  <h3 className="text-xl font-bold">登録済み仮カード</h3>
  <button
    type="button"
    onClick={deleteAllTemporaryCards}
    disabled={temporaryCards.length === 0}
    className="shrink-0 rounded bg-red-600 px-3 py-2 text-sm font-bold text-white disabled:opacity-40"
  >
    全削除
  </button>
</div>
<div className="grid grid-cols-3 gap-3">
  {temporaryCards.map((card) => (
    <div key={card.id} className="relative min-w-0 border bg-white rounded p-2">
      <img
        src={card.image_url}
        alt="仮カード"
        className="w-full h-auto"
      />
      <button
        type="button"
        onClick={() => deleteTemporaryCard(card.id)}
        aria-label="この仮カードを削除"
        className="absolute right-1 top-1 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-red-600 text-lg font-bold leading-none text-white shadow"
      >
        ×
      </button>
    </div>
  ))}
</div>
  </div>
)}

{manageView === "limitCards" && (

<div className="p-6">

<h2 className="text-2xl font-bold mb-6">
制限カード管理
</h2>

<div className="flex flex-row md:inline-flex gap-2 mb-3">
<>

<input
  type="text"
  autoComplete="off"
  autoCorrect="off"
  autoCapitalize="off"
  spellCheck={false}
  placeholder=""
  className="border p-3 w-full md:w-[500px] pr-10"
  value={limitSearch}
  onChange={(e) => setLimitSearch(e.target.value)}
/>

</>

  <button
    onClick={searchLimitCards}
    className="bg-blue-600 text-white px-4 py-2 rounded"
  >
    検索
  </button>

</div>

<div className="space-y-6">

<div className="border rounded p-4">
<h3 className="text-xl font-bold mb-2">禁止カード</h3>

<div className="space-y-2">

{banCards.map((item) => (

<div
key={item.id}
className="flex items-center gap-3 border rounded p-2"
>

<img
src={getCardImage(item.cards)}
className="w-12 border"
alt={item.cards.card_name}
/>

<div className="flex-1">

<div className="font-bold">
{item.cards.card_name}
</div>

<div className="text-sm text-gray-500">
{item.cards.card_no}
</div>

</div>

<button
  onClick={() => deleteLimitCard(item.id)}
  className="bg-red-600 text-white px-3 py-1 rounded"
>
削除
</button>
</div>

))}
</div>
</div>

<div className="border rounded p-4">
<h3 className="text-xl font-bold mb-2">1枚制限</h3>
<div className="space-y-2">

{limit1Cards.map((item) => (

<div
key={item.id}
className="flex items-center gap-3 border rounded p-2"
>

<img
src={getCardImage(item.cards)}
className="w-12 border"
alt={item.cards.card_name}
/>

<div className="flex-1">

<div className="font-bold">
{item.cards.card_name}
</div>

<div className="text-sm text-gray-500">
{item.cards.card_no}
</div>

</div>

<button
  onClick={() => deleteLimitCard(item.id)}
  className="bg-red-600 text-white px-3 py-1 rounded"
>
削除
</button>

</div>

))}

</div>
</div>

<div className="border rounded p-4">
<h3 className="text-xl font-bold mb-2">2枚制限</h3>
<div className="space-y-2">

{limit2Cards.map((item) => (

<div
key={item.id}
className="flex items-center gap-3 border rounded p-2"
>

<img
src={getCardImage(item.cards)}
className="w-12 border"
alt={item.cards.card_name}
/>

<div className="flex-1">

<div className="font-bold">
{item.cards.card_name}
</div>

<div className="text-sm text-gray-500">
{item.cards.card_no}
</div>

</div>

<button
  onClick={() => deleteLimitCard(item.id)}
  className="bg-red-600 text-white px-3 py-1 rounded"
>
削除
</button>

</div>

))}

</div>
</div>

<div className="border rounded p-4">
<h3 className="text-xl font-bold mb-2">3枚制限</h3>
<div className="space-y-2">

{limit3Cards.map((item) => (

<div
key={item.id}
className="flex items-center gap-3 border rounded p-2"
>

<img
src={getCardImage(item.cards)}
className="w-12 border"
alt={item.cards.card_name}
/>

<div className="flex-1">

<div className="font-bold">
{item.cards.card_name}
</div>

<div className="text-sm text-gray-500">
{item.cards.card_no}
</div>

</div>

<button
  onClick={() => deleteLimitCard(item.id)}
  className="bg-red-600 text-white px-3 py-1 rounded"
>
削除
</button>

</div>

))}

</div>
</div>

<div className="border rounded p-4">
<h3 className="text-xl font-bold mb-2">選抜制限</h3>
<div className="space-y-3">

  <div className="flex gap-2">

    <button
      onClick={() => {
        if (!selectedLimitCard) return;
        setSelectionCard1(selectedLimitCard);
      }}
      className="bg-blue-600 text-white px-3 py-1 rounded"
      disabled={!selectedLimitCard}
    >
      ①に設定
    </button>

    <button
      onClick={() => {
        if (!selectedLimitCard) return;
        setSelectionCard2(selectedLimitCard);
      }}
      className="bg-green-600 text-white px-3 py-1 rounded"
      disabled={!selectedLimitCard}
    >
      ②に設定
    </button>

    <button
      onClick={saveSelectionLimit}
      className="bg-purple-600 text-white px-3 py-1 rounded"
    >
      登録
    </button>

  </div>

  <div className="border rounded p-2">

    <div>
      ①：
      {selectionCard1 ? `${selectionCard1.card_no} ${selectionCard1.card_name}` : "未選択"}
    </div>

    <div>
      ②：
      {selectionCard2 ? `${selectionCard2.card_no} ${selectionCard2.card_name}` : "未選択"}
    </div>

</div>
<div className="mt-4 space-y-2">

{selectionLimits.map((item) => (

<div
key={item.id}
className="border rounded p-2 flex items-center justify-between"
>

<div className="flex flex-col md:flex-row items-start md:items-center gap-4 flex-1">

  <div className="flex items-center gap-3">

    <img
      src={getCardImage(item.card1)}
      className="w-12 border"
      alt={item.card1.card_name}
    />

    <div>

      <div className="font-bold">
        {item.card1.card_name}
      </div>

      <div className="text-sm text-gray-500">
        {item.card1.card_no}
      </div>

    </div>

  </div>

<div className="text-2xl font-bold">
  <span className="md:hidden">↕</span>
  <span className="hidden md:inline">⇔</span>
</div>

  <div className="flex items-center gap-3">

    <img
      src={getCardImage(item.card2)}
      className="w-12 border"
      alt={item.card2.card_name}
    />

    <div>

      <div className="font-bold">
        {item.card2.card_name}
      </div>

      <div className="text-sm text-gray-500">
        {item.card2.card_no}
      </div>

    </div>

  </div>

</div>

<button
onClick={() => deleteSelectionLimit(item.id)}
className="bg-red-600 text-white px-3 py-1 rounded"
>
削除
</button>

</div>

))}

</div>
</div>
</div>

{limitCards.length > 0 && (

<div className="mt-8">

<h3 className="text-xl font-bold mb-4">
検索結果
</h3>

<div className="space-y-2 max-h-[500px] overflow-y-auto">

{limitCards.map(card=>(

<div
key={card.id}
onClick={() => setSelectedLimitCard(card)}
className={`border rounded p-2 flex items-center gap-3 cursor-pointer ${
  selectedLimitCard?.id === card.id ? "border-blue-600 border-4" : ""
}`}
>

<img
src={getCardImage(card)}
className="w-12 border"
alt={card.card_name}
/>

<div className="flex-1">

<div className="font-bold">
{card.card_name}
</div>

<div className="text-sm text-gray-500">
{card.card_no}
</div>

</div>

<button
  onClick={() => saveLimitCard(card.id, "ban")}
  className="border px-3 py-1"
>
禁止
</button>

<button 
onClick={() => saveLimitCard(card.id, "limit1")}
className="border px-3 py-1">
1枚
</button>

<button 
onClick={() => saveLimitCard(card.id, "limit2")}
className="border px-3 py-1">
2枚
</button>

<button
onClick={() => saveLimitCard(card.id, "limit3")}
className="border px-3 py-1">
3枚
</button>

<button
className="border px-3 py-1"
disabled
>
選抜
</button>

</div>

))}

</div>

</div>

)}

</div>

</div>

)}

</>

)}


{user &&
activeTab === "mypage" && (

<>

{/*
<h2 className="text-2xl md:text-4xl font-bold">
  マイページ
</h2>
*/}

<div className="max-w-3xl">

<div className="border rounded-lg bg-white shadow p-6">

<div className="flex items-center justify-between">

<div>

<div className="text-gray-500 text-sm">
ログイン中
</div>

<div className="text-xl font-bold break-all">
{user?.email}
</div>

</div>

<button
onClick={logout}
className="bg-red-500 hover:bg-red-600 text-white px-6 py-2 rounded"
>
ログアウト
</button>

</div>

</div>


<div className="border rounded-lg bg-white shadow p-6 mt-6">
  <div className="text-xl font-bold mb-4">
    表示設定
  </div>

  <div className="border rounded p-4">
    <label className="flex items-center justify-between gap-3">
      <span>
        カード一覧の所持数・不足数を表示
      </span>
      <input
        type="checkbox"
        checked={showCollectionCounts}
onChange={async (e) => {
  const checked = e.target.checked;

  const { error } = await supabase
    .from("profiles")
    .update({
      show_collection_counts: checked,
    })
    .eq("id", user.id);

  if (error) {
    alert("設定の保存に失敗しました");
    console.error(error);
    return;
  }

  setShowCollectionCounts(checked);
}}
        className="h-5 w-5"
      />
    </label>
  </div>
</div>

  <div className="border rounded p-4 mt-3 bg-white">
    <label className="flex items-center justify-between gap-3">
      <span>
        カード一覧のカード名を表示
      </span>
      <input
        type="checkbox"
        checked={showCardNames}
        onChange={async (e) => {
          const checked = e.target.checked;

          const { error } = await supabase
            .from("profiles")
            .update({
              show_card_names: checked,
            })
            .eq("id", user.id);

          if (error) {
            alert("設定の保存に失敗しました");
            console.error(error);
            return;
          }

          setShowCardNames(checked);
        }}
        className="h-5 w-5"
      />
    </label>
  </div>

{role === "admin" && (

<div className="border rounded-lg bg-white shadow p-6 mt-6">

<div className="text-2xl font-bold mb-4">
サイト設定
</div>

<div className="border rounded p-4">

<div className="flex gap-3">

<button
onClick={() => setRegistrationApproval(true)}
className={`px-6 py-2 rounded ${
registrationApproval
? "bg-green-500 text-white"
: "bg-gray-300"
}`}
>
ON
</button>

<button
onClick={() => setRegistrationApproval(false)}
className={`px-6 py-2 rounded ${
!registrationApproval
? "bg-red-500 text-white"
: "bg-gray-300"
}`}
>
OFF
</button>

<button
onClick={saveRegistrationSetting}
className="bg-blue-600 text-white px-6 py-2 rounded"
>
設定を保存
</button>

</div>

<div className="mt-8">

<div className="text-xl font-bold mb-4">
承認待ちユーザー
</div>

{pendingUsers.length === 0 ? (

<div className="text-gray-500">
承認待ちユーザーはいません
</div>

) : (

pendingUsers.map((pendingUser) => (

<div
key={pendingUser.id}
className="border rounded p-3 mb-3 flex justify-between items-center"
>

<div>
{pendingUser.email}
</div>

<button
onClick={() => approveUser(pendingUser.id)}
className="bg-green-600 text-white px-4 py-2 rounded"
>
承認
</button>

</div>

))

)}

</div>

<div className="text-sm text-gray-500 mt-3">
ON：管理者が承認するまでログインできません。<br />
OFF：新規登録後すぐに利用できます。
</div>

</div>

</div>

)}

</div>

</>

)}

</div>

{zoomCard && (

<div className="fixed inset-0 bg-black/70 z-[100] flex items-center justify-center"onClick={()=>setZoomCard(null)}>

<div
className="bg-white p-4 rounded flex flex-col items-center"
onClick={(e)=>
e.stopPropagation()
}
>

<img
src={getCardImage(zoomCard)}
alt={zoomCard.card_name}
className="max-h-[90vh] max-w-[90vw]"
/>

<div className="mt-3 text-center">
  <div className="text-sm text-gray-600">
    {zoomCard.card_no}
  </div>
  <div className="text-base font-bold">
    {zoomCard.card_name}
  </div>
</div>

</div>

</div>

)}

{previewImage && (

<div
  className="fixed inset-0 bg-black/80 z-[9999] flex items-center justify-center p-4"
  onClick={() => setPreviewImage(null)}
>

  <img
    src={previewImage}
    alt=""
    className="max-w-full max-h-full bg-white rounded"
    onClick={(e) => e.stopPropagation()}
  />

  <button
    className="absolute top-4 right-4 bg-white rounded-full w-10 h-10 text-2xl"
    onClick={() => setPreviewImage(null)}
  >
    ×
  </button>

</div>

)}

{savingDeckImage && (
  <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50">
    <div className="rounded-lg bg-white px-8 py-6 text-center shadow-lg">
      <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600" />
      <p className="text-lg font-bold">画像を保存中…</p>
      <p className="mt-2 text-sm text-gray-600">
        画像の生成が完了するまでお待ちください
      </p>
    </div>
  </div>
)}

{showSaveImage && (

<div
  ref={saveImageRef}
  className="fixed inset-0 z-[9999] bg-white overflow-auto"
>

  <DeckImageForSave
    deckName={deckName}
    rideDeck={[
      rideG3,
      rideG2,
      rideG1,
      rideG0,
      rideGenerator,
    ].filter(Boolean)}
    mainDeck={displayMainDeckGrouped}
    gDeck={gDeckGrouped}
    finisherDeck={finisherDeckGrouped}
    getCardImage={getCardImage}
  />

</div>

)}
</div>

{previewImage && (
  <div
    className="fixed inset-0 bg-black/80 flex flex-col items-center justify-center z-[9999]"
    onClick={() => setPreviewImage(null)}
  >
    <img
      src={previewImage}
      alt="保存画像"
      className="max-w-full max-h-[90vh]"
    />

    <div className="mt-4 text-white text-center">
      長押しして画像を保存してください。<br />
      （タップすると閉じます）
    </div>
  </div>
)}

{showLimitModal && (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
    onClick={() => setShowLimitModal(false)}
  >
    <div
  className="bg-white rounded-lg shadow-lg w-[95%] max-w-5xl max-h-[80vh] overflow-y-auto"
  onClick={(e)=>e.stopPropagation()}
>

<div className="flex items-center justify-between border-b p-4">
  <h2 className="text-xl font-bold">
    制限カード一覧
  </h2>

  <button
    onClick={() => setShowLimitModal(false)}
    className="text-2xl font-bold px-2"
  >
    ✕
  </button>

</div>
<div className="p-4">

  <h3 className="text-lg font-bold mb-3">
    🚫 禁止カード
  </h3>

  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">

    {banCards.map((item:any)=>(

      <div
        key={item.id}
        className="text-center"
      >

        <img
          src={getCardImage(item.cards)}
          className="w-24 mx-auto rounded"
        />

        <div className="text-sm mt-2 break-words">
          {item.cards.card_name}
        </div>

      </div>

    ))}

    {banCards.length===0&&(
      <div className="text-gray-500">
        登録されていません
      </div>
    )}

  </div>

<h3 className="text-lg font-bold mt-8 mb-3">
  ① 1枚制限
</h3>

<div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">

  {limit1Cards.map((item:any)=>(

    <div key={item.id} className="text-center">

      <img
        src={getCardImage(item.cards)}
        className="w-24 mx-auto rounded"
      />

      <div className="text-sm mt-2 break-words">
        {item.cards.card_name}
      </div>

    </div>

  ))}

  {limit1Cards.length===0&&(
    <div className="text-gray-500">
      登録されていません
    </div>
  )}

</div>

<h3 className="text-lg font-bold mt-8 mb-3">
  ② 2枚制限
</h3>

<div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">

  {limit2Cards.map((item:any)=>(

    <div key={item.id} className="text-center">

      <img
        src={getCardImage(item.cards)}
        className="w-24 mx-auto rounded"
      />

      <div className="text-sm mt-2 break-words">
        {item.cards.card_name}
      </div>

    </div>

  ))}

  {limit2Cards.length===0&&(
    <div className="text-gray-500">
      登録されていません
    </div>
  )}

</div>

<h3 className="text-lg font-bold mt-8 mb-3">
  ③ 3枚制限
</h3>

<div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">

  {limit3Cards.map((item:any)=>(

    <div key={item.id} className="text-center">

      <img
        src={getCardImage(item.cards)}
        className="w-24 mx-auto rounded"
      />

      <div className="text-sm mt-2 break-words">
        {item.cards.card_name}
      </div>

    </div>

  ))}

  {limit3Cards.length===0&&(
    <div className="text-gray-500">
      登録されていません
    </div>
  )}

</div>

</div>
<h3 className="text-lg font-bold mt-8 mb-4">
  🔄 選抜制限
</h3>

<div className="flex flex-col items-center gap-10">

  {selectionLimits.map((item:any)=>(

<div
  key={item.id}
  className="w-full flex flex-col items-center gap-2"
>

  <div className="flex flex-row justify-center items-center gap-3 md:gap-8">

    <img
      src={getCardImage(item.card1)}
      className="w-24 md:w-28 rounded shadow"
    />

    <div className="text-4xl font-bold">
      ⇔
    </div>

    <img
      src={getCardImage(item.card2)}
      className="w-24 md:w-28 rounded shadow"
    />

  </div>

  <div className="flex flex-row justify-center gap-3 md:gap-8">

    <div className="w-24 md:w-28 text-center text-sm break-words">
      {item.card1.card_name}
    </div>

    <div className="w-10" />

    <div className="w-24 md:w-28 text-center text-sm break-words">
      {item.card2.card_name}
    </div>

  </div>

</div>

  ))}

  {selectionLimits.length===0&&(
    <div className="text-gray-500">
      登録されていません
    </div>
  )}

</div>
</div>
</div>
)}

{decklogResult && (
  <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
    <div className="w-full max-w-md rounded-xl bg-white p-5 shadow-xl">
      <h2 className="text-lg font-bold">
        DECK LOG用データを作成しました
      </h2>

      <p className="mt-3 text-sm">
        デッキの転送データを作成しました。
      </p>

<a
  href={decklogResult.url}
  target="_blank"
  rel="noopener noreferrer"
  onClick={(e) => {
if ((navigator as Navigator & { standalone?: boolean }).standalone === true) {
      e.preventDefault();
      window.location.href = `x-safari-${decklogResult.url}`;
    }
  }}
  className="mt-4 block rounded bg-blue-600 px-4 py-3 text-center font-semibold text-white"
>
  DECK LOGを開く
</a>

      <p className="mt-4 text-sm text-gray-500">転送ID</p>
      <p className="break-all text-sm">{decklogResult.id}</p>

      <div className="mt-5 flex justify-end gap-2">
        <button
        onClick={async () => {
        try {await navigator.clipboard.writeText(decklogResult.url);alert("URLをコピーしました");
       } catch {
       alert("URLをコピーできませんでした");
       }
       }}

          className="rounded border px-4 py-2"
        >
          URLをコピー
        </button>

        <button
          onClick={() => setDecklogResult(null)}
          className="rounded bg-gray-200 px-4 py-2"
        >
          閉じる
        </button>
      </div>
    </div>
  </div>
)}

{decklogHelpOpen && (
  <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 p-4">
    <div className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-xl bg-white p-5 text-black shadow-xl">
<div className="flex items-center justify-between gap-2">
  <h2 className="text-base md:text-xl font-bold whitespace-nowrap">DECK LOGへの登録方法</h2>
  <button
    onClick={() => setDecklogHelpOpen(false)}
    className="shrink-0 rounded bg-gray-200 px-3 py-2 text-sm md:text-base whitespace-nowrap"
  >
    閉じる
  </button>
</div>

            <div className="mt-4 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setDecklogHelpTab("ios")}
          className={`rounded-lg px-4 py-3 font-bold ${decklogHelpTab === "ios" ? "bg-black text-white" : "bg-gray-200 text-black"}`}
        >
          iOS
        </button>
        <button
          type="button"
          onClick={() => setDecklogHelpTab("android")}
          className={`rounded-lg px-4 py-3 font-bold ${decklogHelpTab === "android" ? "bg-black text-white" : "bg-gray-200 text-black"}`}
        >
          Android
        </button>
      </div>

      <ol className="list-decimal pl-5 mt-4 space-y-2">
        <li>この画面で「デッキログへ登録」を押し、登録するデッキを選択します。</li>
        <li>作成完了画面に表示されたリンクからDECK LOGを開きます。</li>
        <li>デッキログでブックマークレットを実行します。</li>
        <li>登録完了後、内容を確認してDECK LOG側で手動保存します。</li>
      </ol>
       <p className="mt-2 text-sm">
            ※先にログイン操作を行った後にURLを開き、ブックマークレットを実行するのがオススメです。
       </p>

      <h3 className="mt-5 font-bold">ブックマークレット</h3>

{decklogHelpTab === "ios" ? (
  <div className="mt-2 text-sm">
    <p className="mb-2 font-bold">初回のみ、ブックマークを作成してください。</p>
    <ol className="list-decimal pl-5 space-y-1">
      <li>Safariで適当なページをブックマークに追加します。</li>
      <li>ブックマークの名前を「DECK LOG自動登録」などに変更します。</li>
      <li>作成したブックマークの編集画面を開き、URL欄を下のブックマークレットのコードに置き換えて保存します。</li>
      <li>以降は、DECK LOGのデッキ作成画面を開き、このブックマークを選ぶと自動登録を実行できます。</li>
    </ol>
    <p className="mt-2">※ ブックマークレットのコードは、下の「ブックマークレットをコピー」ボタンからコピーしてください。</p>
  </div>
) : (
  <div className="mt-2 text-sm">
    <p className="mb-2 font-bold">初回のみ、ブックマークを作成してください。</p>
    <ol className="list-decimal pl-5 space-y-1">
      <li>Android版Chromeで適当なページを開き、メニュー「︙」からブックマークに追加します。</li>
      <li>メニュー「︙」→「ブックマーク」を開き、作成したブックマークのメニューから「編集」を選びます。</li>
      <li>名前を「DECK LOG自動登録」などに変更し、URL欄を下のブックマークレットのコードに置き換えて保存します。</li>
      <li>以降は、DECK LOGのデッキ作成画面を開き、Chromeのアドレスバーにブックマーク名を入力します。</li>
      <li>候補に表示されたブックマークをタップして、ブックマークレットを実行します。</li>
    </ol>
    <p className="mt-2">※ ブックマークレットのコードは、下の「ブックマークレットをコピー」ボタンからコピーしてください。</p>
    <p className="mt-2">※ ブックマーク一覧から直接開くのではなく、アドレスバーの候補から実行してください。</p>
  </div>
)}


      <textarea
  readOnly
  value={decklogBookmarklet}
  rows={6}
  className="mt-3 w-full rounded border border-gray-300 p-3 text-xs"
  onFocus={(e) => e.currentTarget.select()}
/>

<button
  type="button"
  onClick={async () => {
    try {
      await navigator.clipboard.writeText(decklogBookmarklet);
      alert("ブックマークレットをコピーしました");
    } catch {
      alert("コピーできませんでした。コード欄を長押ししてコピーしてください。");
    }
  }}
  className="mt-2 w-full rounded bg-black px-4 py-3 text-white"
>
  ブックマークレットをコピー
</button>

      <button
        onClick={() => setDecklogHelpOpen(false)}
        className="mt-4 w-full rounded bg-black px-4 py-3 text-white"
      >
        閉じる
      </button>
    </div>
  </div>
)}

</main>

);
}