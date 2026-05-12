/**
 * config.js — テトリス 画像・設定ファイル
 * ==========================================
 * ここに画像のURLを入れるだけでカスタマイズできます。
 * 空文字 "" のままにしておくとデフォルトのカラーブロックが使われます。
 */

const IMAGE_CONFIG = {

  /**
   * 背景画像のURL
   * 例: "./images/background.png"
   */
  background: "./images/background.png",

  /**
   * 7種類のブロック画像URL
   * 各ブロック名（I, O, T, S, Z, J, L）に対応します。
   *
   * I ████  (水色) — 縦4マスの棒
   * O ██    (黄色) — 2×2の四角
   *    ██
   * T ███   (紫)   — T字型
   *   █
   * S  ██   (緑)   — S字型
   *   ██
   * Z ██    (赤)   — Z字型
   *    ██
   * J ███   (青)   — J字型
   *     █
   * L ███   (オレンジ) — L字型
   *   █
   *
   * 推奨画像サイズ: 32×32px 〜 64×64px (PNG/JPG/WebP)
   */
  pieces: {
    I: "./images/england.png",   // 棒型ブロック (例: "https://example.com/block_I.png")
    O: "./images/france.png",   // 四角ブロック (例: "https://example.com/block_O.png")
    T: "./images/germany.png",   // T字ブロック (例: "https://example.com/block_T.png")
    S: "./images/gonzou.png",   // S字ブロック (例: "https://example.com/block_S.png")
    Z: "./images/haruru_t.png",   // Z字ブロック (例: "https://example.com/block_Z.png")
    J: "./images/italy.png",   // J字ブロック (例: "https://example.com/block_J.png")
    L: "./images/switzerland.png",   // L字ブロック (例: "https://example.com/block_L.png")
  },

};
