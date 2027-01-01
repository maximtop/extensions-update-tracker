/**
 * @file HTML of the store images. Each template is rendered at its exact target
 * size; `data-fit` marks a title that may shrink to fit and `data-inside` marks
 * a box that must stay within the canvas, clear of the caption, and hold its
 * own content.
 */

import {
    FEATURED_EXTENSION,
    FEATURED_SHORT_NAME,
    iconDataUrl,
    latestUpdate,
    UNREAD_COUNT,
} from './demo-data';
import {
    BAND_HEIGHT,
    MARQUEE_SIZE,
    POPUP_WIDTH,
    POPUP_ZOOM,
    SCREENSHOT_SIZE,
    SMALL_TILE_SIZE,
    UI_SLOT,
    type Size,
} from './sizes';

/**
 * The product's button blue.
 */
const BLUE = '#185CDF';

const INK = '#22262A';

/**
 * The product's display serif, as in `src/common/styles/theme.css`.
 */
const SERIF = "'Iowan Old Style', 'Charter', 'Bitstream Charter', Georgia";

/**
 * Serif faces for the scripts the display serif does not cover.
 */
const SCRIPT_SERIFS: Record<string, string> = {
    ja: "'Hiragino Mincho ProN'",
    ko: 'AppleMyungjo',
    'zh-CN': "'Songti SC'",
    'zh-TW': "'Songti TC'",
};

const FEATURED_ICON = `<img src="${iconDataUrl(FEATURED_EXTENSION.icon)}" width="100%" height="100%">`;

const MINUTES_PER_DAY = 24 * 60;

/**
 * Recolors the icon for a blue ground, where its own blues barely show: the
 * outline becomes white and the pale fill a translucent white.
 */
const ON_BLUE_FILTER = '<svg width="0" height="0" style="position:absolute">'
    + '<filter id="on-blue" color-interpolation-filters="sRGB">'
    + '<feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -1.1 0 0 0 1.34"/>'
    + '<feComposite in2="SourceAlpha" operator="in"/></filter></svg>';

/**
 * A captioned screenshot.
 */
export interface FrameContent {
    /**
     * BCP 47 tag of the caption's language.
     */
    lang: string;

    /**
     * Caption text.
     */
    caption: string;

    /**
     * Data URI of the UI capture.
     */
    image: string;
}

/**
 * Strings of the update notification drawn over the settings frame.
 */
export interface NotificationStrings {
    /**
     * Notification title.
     */
    title: string;

    /**
     * Notification body.
     */
    message: string;

    /**
     * Primary button.
     */
    enable: string;

    /**
     * Secondary button.
     */
    uninstall: string;
}

/**
 * Escapes a text for use in the markup of a frame.
 *
 * @param text Plain text.
 *
 * @returns The text with HTML special characters replaced.
 */
const escapeHtml = (text: string): string => {
    return text
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;');
};

/**
 * Words the age of a version the way the English extension UI does.
 *
 * @param agoMs Age in milliseconds.
 *
 * @returns Text such as "9 days ago".
 */
const formatAge = (agoMs: number): string => {
    const minutes = Math.floor(agoMs / 60_000);
    const format = new Intl.RelativeTimeFormat('en');
    if (minutes >= MINUTES_PER_DAY) {
        return format.format(-Math.floor(minutes / MINUTES_PER_DAY), 'day');
    }
    return minutes >= 60
        ? format.format(-Math.floor(minutes / 60), 'hour')
        : format.format(-minutes, 'minute');
};

/**
 * Draws the extension icon.
 *
 * @param icon Data URI of the icon.
 * @param size Width and height in pixels.
 * @param onBlue Whether it sits on a blue ground.
 *
 * @returns Image markup.
 */
const mark = (icon: string, size: number, onBlue = false): string => {
    const style = onBlue ? ' style="filter:url(#on-blue)"' : '';
    return `<img class="mark" src="${icon}" width="${size}" height="${size}"${style}>`;
};

/**
 * Wraps a frame body into a document of the given size.
 *
 * @param lang BCP 47 tag of the text.
 * @param size Canvas size.
 * @param css Frame styles.
 * @param body Frame markup.
 *
 * @returns The document.
 */
const page = (lang: string, size: Size, css: string, body: string): string => {
    const serif = [SERIF, SCRIPT_SERIFS[lang], 'serif'].filter(Boolean).join(', ');
    return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0}img{display:block;flex:none}
body{width:${size.width}px;height:${size.height}px;overflow:hidden;position:relative;color:${INK};
font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',system-ui,sans-serif}
h1{font-family:${serif};font-weight:600;letter-spacing:-.015em;color:#fff;text-wrap:balance;word-break:keep-all}
.mono{font-family:'SFMono-Regular','Cascadia Code','Roboto Mono',ui-monospace,monospace}
${css}</style></head><body>${body}</body></html>`;
};

/**
 * First screenshot: the caption beside the toolbar badge and the open popup.
 *
 * @param content Caption and popup capture.
 * @param icon Data URI of the extension icon.
 *
 * @returns The document.
 */
export const popupFrame = (content: FrameContent, icon: string): string => {
    return page(content.lang, SCREENSHOT_SIZE, `
body{background:#F1F3F4}
.left{position:absolute;inset:0 740px 0 0;background:${BLUE};display:flex;align-items:center;padding:0 40px 0 51px}
h1{font-size:58px;line-height:1.17;white-space:pre-line}
.bar{position:absolute;left:540px;right:0;top:0;height:76px;background:#fff;border-bottom:1px solid #DADCE0;
display:flex;align-items:center;gap:22px;padding:0 28px 0 24px}
.omni{flex:1;height:46px;border-radius:23px;background:#E9EDF3}
.act{position:relative;width:52px;height:52px;border-radius:12px;background:#E3E8F0;display:grid;place-items:center}
.badge{position:absolute;right:-7px;bottom:-4px;min-width:26px;height:24px;border-radius:7px;background:#F00;
color:#fff;font-size:18px;font-weight:700;line-height:24px;text-align:center}
.dots{width:5px;height:5px;border-radius:50%;background:#5F6368;box-shadow:0 -9px #5F6368,0 9px #5F6368}
.pop{position:absolute;right:56px;top:86px;width:${POPUP_WIDTH * POPUP_ZOOM}px;border-radius:14px;
box-shadow:0 0 0 1px rgba(0,0,0,.12),0 14px 36px rgba(0,0,0,.2)}
`, `<div class="left"><h1 data-fit="46">${escapeHtml(content.caption)}</h1></div>
<div class="bar"><div class="omni"></div><div class="act">${mark(icon, 34)}
<span class="badge">${UNREAD_COUNT}</span></div>
<div class="dots"></div></div><img class="pop" data-inside src="${content.image}">`);
};

/**
 * Screenshot with a caption band over the options page.
 *
 * @param content Caption and page capture.
 * @param css Styles of the overlay.
 * @param overlay Markup drawn over the capture.
 *
 * @returns The document.
 */
export const bandFrame = (content: FrameContent, css = '', overlay = ''): string => {
    return page(content.lang, SCREENSHOT_SIZE, `
.band{height:${BAND_HEIGHT}px;background:${BLUE};display:flex;align-items:center;padding:0 51px}
h1{font-size:46px;line-height:1.13;white-space:nowrap}
.ui{position:absolute;left:0;top:${BAND_HEIGHT}px;width:${UI_SLOT.width}px;height:${UI_SLOT.height}px}
${css}`, `<div class="band"><h1 data-fit="36">${escapeHtml(content.caption)}</h1></div>
<img class="ui" src="${content.image}">${overlay}`);
};

/**
 * Screenshot of the auto-disable setting with the update notification over it.
 *
 * @param content Caption and settings capture.
 * @param notification Strings of the extension's notification.
 * @param icon Data URI of the extension icon.
 *
 * @returns The document.
 */
export const notificationFrame = (content: FrameContent, notification: NotificationStrings, icon: string): string => {
    return bandFrame(content, `
.note{position:absolute;right:51px;bottom:40px;width:900px;border-radius:18px;background:#fff;
box-shadow:0 0 0 1px rgba(0,0,0,.12),0 24px 60px rgba(0,0,0,.28);padding:28px 30px 24px}
.top{display:flex;gap:22px}.t{font-size:27px;font-weight:650;line-height:34px}
.m{font-size:24px;line-height:33px;margin-top:4px;color:#454B52}.m:lang(ko){word-break:keep-all}
.btns{display:flex;gap:14px;margin-top:22px;padding-left:78px}
.b{height:52px;padding:0 26px;border-radius:26px;font-size:22px;font-weight:600;display:flex;align-items:center;
background:#E8EEFB;color:${BLUE}}.b.p{background:${BLUE};color:#fff}
`, `<div class="note" data-inside><div class="top">${mark(icon, 56)}<div>
<div class="t">${escapeHtml(notification.title)}</div>
<div class="m">${escapeHtml(notification.message)}</div></div></div>
<div class="btns"><span class="b p">${escapeHtml(notification.enable)}</span>
<span class="b">${escapeHtml(notification.uninstall)}</span></div></div>`);
};

/**
 * Small promo tile, 440x280.
 *
 * @param icon Data URI of the extension icon.
 *
 * @returns The document.
 */
export const smallTile = (icon: string): string => {
    const { previous, current } = latestUpdate(FEATURED_EXTENSION);

    return page('en', SMALL_TILE_SIZE, `
body{background:${BLUE};padding:24px}
.n{display:flex;align-items:center;gap:11px;height:40px}h1{font-size:27px;line-height:40px;white-space:nowrap}
.card{margin-top:18px;height:174px;border-radius:16px;background:#fff;padding:22px 22px 0}
.r{display:flex;align-items:center;gap:12px;font-size:23px;font-weight:650;white-space:nowrap}
.r i{width:40px;height:40px}
.pill{margin-left:auto;background:${BLUE};color:#fff;border-radius:99px;font-size:18px;font-weight:700;padding:4px 13px}
.v{margin-top:25px;font-size:43px;line-height:52px;font-weight:700;letter-spacing:-.045em;color:#5B646C;
white-space:nowrap}.v b{color:${BLUE}}
`, `${ON_BLUE_FILTER}<div class="n">${mark(icon, 34, true)}<h1>Extensions Update Tracker</h1></div>
<div class="card" data-inside><div class="r"><i>${FEATURED_ICON}</i>${FEATURED_SHORT_NAME}
<span class="pill">New</span></div>
<div class="v mono">${previous} → <b>${current}</b></div></div>`);
};

/**
 * Left edges of the versions on the marquee's timeline, oldest first.
 */
const MARQUEE_NODE_LEFT = [30, 325, 630];

/**
 * Marquee, 1400x560, with everything inside the central 1000x400 area.
 *
 * @param icon Data URI of the extension icon.
 *
 * @returns The document.
 */
export const marquee = (icon: string): string => {
    const versions = FEATURED_EXTENSION.versions.slice(-MARQUEE_NODE_LEFT.length);
    const nodes = versions.map(({ version, agoMs }, index) => {
        const current = index === versions.length - 1 ? ' cur' : '';
        return `<div class="node${current}" style="left:${MARQUEE_NODE_LEFT[index]}px">`
            + `<div class="ver mono">${version}</div><div class="dot"></div>`
            + `<div class="d">${formatAge(agoMs)}</div></div>`;
    }).join('');

    return page('en', MARQUEE_SIZE, `
body{background:${BLUE}}
.n{position:absolute;left:0;right:0;top:88px;display:flex;justify-content:center;align-items:center;gap:20px}
h1{font-size:62px;line-height:72px;white-space:nowrap}
.card{position:absolute;left:230px;width:940px;top:200px;height:272px;border-radius:24px;background:#fff}
.h{position:absolute;left:44px;top:28px;display:flex;align-items:center;gap:14px;font-size:28px;font-weight:650}
.h i{width:44px;height:44px}
.line{position:absolute;left:150px;right:170px;top:189px;height:4px;background:#C9D3E3}
.node{position:absolute;top:104px;width:260px;text-align:center}
.ver{font-size:42px;line-height:52px;font-weight:600;color:#5B646C;letter-spacing:-.03em}
.dot{position:absolute;left:119px;top:76px;width:22px;height:22px;border-radius:50%;background:#fff;
border:5px solid #8A97A8}
.d{margin-top:52px;font-size:26px;line-height:34px;color:#4A525A}
.cur .ver{color:${BLUE};font-weight:700;font-size:50px}
.cur .dot{background:${BLUE};border-color:${BLUE};width:30px;height:30px;left:115px;top:72px}
.cur .d{color:${INK};font-weight:650}
.pill{position:absolute;right:44px;top:32px;background:${BLUE};color:#fff;border-radius:99px;font-size:23px;
font-weight:700;padding:4px 18px}
`, `${ON_BLUE_FILTER}<div class="n">${mark(icon, 62, true)}<h1>Extensions Update Tracker</h1></div>
<div class="card" data-inside><div class="h"><i>${FEATURED_ICON}</i>${FEATURED_EXTENSION.name}</div>
<span class="pill">New</span><div class="line"></div>${nodes}</div>`);
};
