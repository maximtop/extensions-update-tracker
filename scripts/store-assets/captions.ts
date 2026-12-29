/**
 * @file Screenshot captions for every store listing locale.
 */

/**
 * The four screenshot captions of one locale.
 *
 * The first one sits in a narrow column, so it may carry `\n` to set its line
 * breaks by hand. The other three have to fit on one line.
 */
export interface Captions {
    /**
     * Toolbar badge and popup.
     */
    popup: string;

    /**
     * Version history.
     */
    history: string;

    /**
     * Auto-disable and its notification.
     */
    autoDisable: string;

    /**
     * Dark theme.
     */
    darkTheme: string;
}

/**
 * Captions keyed by the folder names of `src/_locales`. The wording follows the
 * terms each locale uses inside the extension.
 */
export const CAPTIONS: Record<string, Captions> = {
    de: {
        popup: 'Wissen, wann sich Erweiterungen aktualisieren',
        history: 'Jede Version und wann sie ankam',
        autoDisable: 'Aktualisierte Erweiterungen bis zur Freigabe pausieren',
        darkTheme: 'Dunkles Design, passend zum Browser',
    },
    en: {
        popup: 'Know when your extensions update',
        history: 'Every version, and when it arrived',
        autoDisable: 'Pause updated extensions until you approve them',
        darkTheme: 'Dark theme that follows your browser',
    },
    es: {
        popup: 'Entérate de cuándo se actualizan tus extensiones',
        history: 'Cada versión y cuándo llegó',
        autoDisable: 'Pausa las extensiones actualizadas hasta aprobarlas',
        darkTheme: 'Tema oscuro que sigue a tu navegador',
    },
    fr: {
        popup: 'Sachez quand vos extensions sont mises à jour',
        history: 'Chaque version, avec sa date d’arrivée',
        autoDisable: 'Suspendez les extensions mises à jour jusqu’à validation',
        darkTheme: 'Un thème sombre qui suit votre navigateur',
    },
    it: {
        popup: 'Scopri quando si aggiornano le tue estensioni',
        history: 'Ogni versione e quando è arrivata',
        autoDisable: 'Sospendi le estensioni aggiornate finché non le approvi',
        darkTheme: 'Tema scuro che segue il tuo browser',
    },
    ja: {
        popup: '拡張機能の\n更新が\nすぐにわかる',
        history: 'すべてのバージョンと、更新された時期',
        autoDisable: '更新された拡張機能は、承認するまで停止',
        darkTheme: 'ブラウザに合わせて切り替わるダークテーマ',
    },
    ko: {
        popup: '확장 프로그램\n업데이트를\n놓치지 마세요',
        history: '모든 버전과 업데이트 시점을 한눈에',
        autoDisable: '업데이트된 확장 프로그램은 승인할 때까지 일시 중지',
        darkTheme: '브라우저 설정을 따르는 다크 테마',
    },
    pt_BR: {
        popup: 'Saiba quando suas extensões são atualizadas',
        history: 'Cada versão e quando ela chegou',
        autoDisable: 'Pause extensões atualizadas até você aprová-las',
        darkTheme: 'Tema escuro que acompanha o seu navegador',
    },
    ru: {
        popup: 'Узнавайте, когда расширения обновляются',
        history: 'Все версии и время их появления',
        autoDisable: 'Обновлённые расширения ждут вашего одобрения',
        darkTheme: 'Тёмная тема вслед за браузером',
    },
    zh_CN: {
        popup: '扩展何时更新\n一目了然',
        history: '每个版本及其更新时间',
        autoDisable: '扩展更新后先停用，经您确认再启用',
        darkTheme: '深色主题，跟随浏览器设置',
    },
};
