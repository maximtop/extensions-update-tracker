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
        history: 'Versionsverlauf mit Datum',
        autoDisable: 'Aktualisierte Erweiterungen bis zur Freigabe deaktivieren',
        darkTheme: 'Dunkles Design, passend zum Browser',
    },
    en: {
        popup: 'Know when your extensions update',
        history: 'Version history with dates',
        autoDisable: 'Keep updated extensions off until you approve them',
        darkTheme: 'Dark theme that follows your browser',
    },
    es: {
        popup: 'Entérate de cuándo se actualizan tus extensiones',
        history: 'Historial de versiones con fechas',
        autoDisable: 'Desactiva las extensiones actualizadas hasta aprobarlas',
        darkTheme: 'Tema oscuro que sigue a tu navegador',
    },
    fr: {
        popup: 'Sachez quand vos extensions sont mises à jour',
        history: 'Historique des versions avec leurs dates',
        autoDisable: 'Désactivez les extensions mises à jour jusqu’à validation',
        darkTheme: 'Un thème sombre qui suit votre navigateur',
    },
    id: {
        popup: 'Tahu saat ekstensi Anda diperbarui',
        history: 'Riwayat versi lengkap dengan tanggal',
        autoDisable: 'Ekstensi yang diperbarui nonaktif sampai disetujui',
        darkTheme: 'Tema gelap yang mengikuti browser Anda',
    },
    it: {
        popup: 'Scopri quando si aggiornano le tue estensioni',
        history: 'Storico delle versioni con le date',
        autoDisable: 'Disattiva le estensioni aggiornate finché non le approvi',
        darkTheme: 'Tema scuro che segue il tuo browser',
    },
    ja: {
        popup: '拡張機能の\n更新が\nすぐにわかる',
        history: '日付付きのバージョン履歴',
        autoDisable: '更新された拡張機能は、承認するまで無効',
        darkTheme: 'ブラウザに合わせて切り替わるダークテーマ',
    },
    ko: {
        popup: '확장 프로그램\n업데이트를\n놓치지 마세요',
        history: '날짜와 함께 보는 버전 기록',
        autoDisable: '업데이트된 확장 프로그램은 승인할 때까지 비활성화',
        darkTheme: '브라우저 설정을 따르는 다크 테마',
    },
    pl: {
        popup: 'Wiedz, kiedy aktualizują się rozszerzenia',
        history: 'Historia wersji z datami',
        autoDisable: 'Zaktualizowane rozszerzenia czekają na akceptację',
        darkTheme: 'Ciemny motyw zgodny z przeglądarką',
    },
    pt_BR: {
        popup: 'Saiba quando suas extensões são atualizadas',
        history: 'Histórico de versões com datas',
        autoDisable: 'Desative extensões atualizadas até você aprová-las',
        darkTheme: 'Tema escuro que acompanha o seu navegador',
    },
    ru: {
        popup: 'Узнавайте, когда расширения обновляются',
        history: 'История версий с датами',
        autoDisable: 'Обновлённые расширения отключаются до одобрения',
        darkTheme: 'Тёмная тема вслед за браузером',
    },
    tr: {
        popup: 'Uzantılarınız güncellenince haberiniz olsun',
        history: 'Tarihleriyle sürüm geçmişi',
        autoDisable: 'Güncellenen uzantılar onayınıza dek kapalı kalır',
        darkTheme: 'Tarayıcınıza uyan koyu tema',
    },
    uk: {
        popup: 'Знайте, коли оновлюються розширення',
        history: 'Історія версій з датами',
        autoDisable: 'Оновлені розширення вимкнені до вашої згоди',
        darkTheme: 'Темна тема слідом за браузером',
    },
    vi: {
        popup: 'Biết ngay khi tiện ích được cập nhật',
        history: 'Lịch sử phiên bản kèm ngày',
        autoDisable: 'Tắt tiện ích vừa cập nhật cho đến khi bạn duyệt',
        darkTheme: 'Giao diện tối theo trình duyệt',
    },
    zh_CN: {
        popup: '扩展何时更新\n一目了然',
        history: '带日期的版本历史',
        autoDisable: '扩展更新后先停用，经您确认再启用',
        darkTheme: '深色主题，跟随浏览器设置',
    },
    zh_TW: {
        popup: '擴充功能何時更新\n一目了然',
        history: '附日期的版本記錄',
        autoDisable: '擴充功能更新後先停用，經您確認再啟用',
        darkTheme: '深色主題，跟隨瀏覽器設定',
    },
};
