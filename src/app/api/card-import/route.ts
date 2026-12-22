import { supabaseAdmin } from "@/lib/supabase-admin";
import { NextResponse } from "next/server";
// 公式カード詳細APIから種族を取得する
async function fetchCardRace(
  expansion: string,
  expansionName: string,
  cardNumber: string
): Promise<string | null> {
  const detailUrl = new URL(
    "https://cf-vanguard.com/manage/card-list-user/detail"
  );

  detailUrl.searchParams.set("expansion", expansion);
  detailUrl.searchParams.set("expansion_name", expansionName);
  detailUrl.searchParams.set("cardno", cardNumber);
  detailUrl.searchParams.set("defer_nav", "1");

  const response = await fetch(detailUrl.toString(), {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(
      `詳細APIエラー: ${cardNumber} (${response.status})`
    );
  }

  const data = await response.json();

  return data.card?.tribe || null;
}
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const productId = Number(searchParams.get("productId"));
  const url = searchParams.get("url");

  if (!url || !productId) {
    return NextResponse.json({
      success: false,
      error: "URLまたはproductIdが不正です",
    });
  }

  const sourceUrl = new URL(url);

  const expansionName =
  sourceUrl.searchParams.get("expansion_name") || "";

  const expansionParam =
    sourceUrl.searchParams.get("expansion");

  const expansion =
    expansionParam?.startsWith("expansion=")
      ? expansionParam.replace("expansion=", "")
      : expansionParam;

  if (!expansion) {
    return NextResponse.json({
      success: false,
      error: "expansionを取得できません",
    });
  }

  // 公式カード一覧APIから全カードを取得
  const apiBase =
    "https://cf-vanguard.com/manage/card-list-user/list";

  const firstUrl =
    `${apiBase}?expansion=${expansion}&title=${expansion}&page=1&per_page=24&sort=new`;

  const firstResponse = await fetch(firstUrl);

  if (!firstResponse.ok) {
    return NextResponse.json({
      success: false,
      error: `公式APIエラー: ${firstResponse.status}`,
    });
  }

  const firstData = await firstResponse.json();

  const cards: any[] = [...(firstData.items ?? [])];

  const totalPages = Math.ceil(
    firstData.total / firstData.perPage
  );

  for (let page = 2; page <= totalPages; page++) {
    const pageUrl =
      `${apiBase}?expansion=${expansion}&title=${expansion}&page=${page}&per_page=24&sort=new`;

    const pageResponse = await fetch(pageUrl);

    if (!pageResponse.ok) {
      return NextResponse.json({
        success: false,
        error: `公式API ${page}ページ目の取得に失敗: ${pageResponse.status}`,
      });
    }

    const pageData = await pageResponse.json();

    cards.push(...(pageData.items ?? []));
  }

  if (cards.length !== Number(firstData.total)) {
    return NextResponse.json({
      success: false,
      error: "カード取得件数が一致しません",
      expected: firstData.total,
      actual: cards.length,
    });
  }

// 全カードの種族を取得する
const raceMap = new Map<string, string | null>();

for (const card of cards) {
  const race = await fetchCardRace(
    expansion,
    expansionName,
    card.card_number
  );

  raceMap.set(card.card_number, race);
}

  let insertCount = 0;
  let updateCount = 0;
  let skipCount = 0;

  const rows = cards.map((card, index) => ({
    product_id: productId,
    card_no: card.card_number,
    card_name: card.card_name,
    image_url: `https://cf-vanguard.com/wordpress/wp-content/images/cardlist/${card.picture}`,
    sort_order: index,

nation: card.country || null,
race: raceMap.get(card.card_number) || null,

    grade:
      card.grade && card.grade !== "-"
        ? card.grade
        : null,

    power:
      card.power && card.power !== "-"
        ? card.power
        : null,

    critical:
      card.critical && card.critical !== "-"
        ? card.critical
        : null,

    shield:
      card.shield && card.shield !== "-"
        ? card.shield
        : null,

    rarity: card.rare || null,
    card_type: card.card_kind_name || null,
    skill_icon: card.skill_icon || null,
    card_text: card.text || null,
    flavor_text: null,
    illustrator: null,

    trigger_type:
      card.card_trigger && card.card_trigger !== "-"
        ? card.card_trigger
        : null,
  }));

  const {
    data: existingCards,
    error: loadError,
  } = await supabaseAdmin
    .from("cards")
    .select("*")
    .eq("product_id", productId);

  if (loadError) {
    return NextResponse.json({
      success: false,
      error: loadError,
    });
  }

  for (const row of rows) {
    const data = existingCards?.find(
      (card) => card.card_no === row.card_no
    );

    if (data) {
      const isSame =
        data.card_name === row.card_name &&
        data.image_url === row.image_url &&
        data.nation === row.nation &&
        data.race === row.race &&
        Number(data.grade) === Number(row.grade) &&
        Number(data.power) === Number(row.power) &&
        Number(data.critical) === Number(row.critical) &&
        Number(data.shield) === Number(row.shield) &&
        data.rarity === row.rarity &&
        data.card_type === row.card_type &&
        data.skill_icon === row.skill_icon &&
        data.trigger_type === row.trigger_type &&
        data.card_text === row.card_text &&
        data.flavor_text === row.flavor_text &&
        data.illustrator === row.illustrator &&
        data.sort_order === row.sort_order;

      if (isSame) {
        skipCount++;
        continue;
      }

      const { error: updateError } =
        await supabaseAdmin
          .from("cards")
          .update(row)
          .eq("id", data.id);

      if (updateError) {
        return NextResponse.json({
          success: false,
          failedCard: row.card_no,
          error: updateError,
        });
      }

      updateCount++;
    } else {
      const { error: insertError } =
        await supabaseAdmin
          .from("cards")
          .insert(row);

      if (insertError) {
        console.error("カード登録失敗", {
          card_no: row.card_no,
          card_name: row.card_name,
          error: insertError,
        });

        return NextResponse.json({
          success: false,
          failedCard: row.card_no,
          error: insertError,
        });
      }

      insertCount++;
    }
  }

  return NextResponse.json({
    success: true,
    count: rows.length,
    insertCount,
    updateCount,
    skipCount,
  });
}