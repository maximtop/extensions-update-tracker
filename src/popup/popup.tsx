/**
 * @file Mounts the popup React tree into the popup page's root element.
 */

import React from 'react';
import { createRoot } from 'react-dom/client';

import { restoreTheme } from '../common/theme';

import { App } from './components/App';
import { RootStore, RootStoreContext } from './stores/root-store';

import '../common/styles/theme.css';
import './styles.css';

export const popup = {
    init: () => {
        // Before the first render, so the page never paints in the wrong theme
        restoreTheme();

        const container = document.getElementById('root')!;

        const root = createRoot(container);
        root.render(
            <RootStoreContext.Provider value={new RootStore()}>
                <App />
            </RootStoreContext.Provider>,
        );
    },
};
