import { PluginSettingTab, type SettingDefinitionItem, type Setting } from 'obsidian';
import { sponsorsSettingItems, proNoticeKind, renderProValueCard } from './license/github-obsidian';
import { PRO_UI } from './pro';
import type VimwikiImportPlugin from './main';
import { helloSettingItems } from './hello/settings';
export interface VimwikiImportSettings { source: string; destination: string; diary: string }
export const DEFAULT_SETTINGS: VimwikiImportSettings = { source: '', destination: 'Vimwiki notes', diary: '' };
export function normalizeSettings(saved: Partial<VimwikiImportSettings> | null | undefined): VimwikiImportSettings {
	if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return { ...DEFAULT_SETTINGS };
	return Object.fromEntries(Object.entries(DEFAULT_SETTINGS).map(([k,v]) => [k, typeof saved[k as keyof VimwikiImportSettings] === 'string' ? saved[k as keyof VimwikiImportSettings] : v])) as unknown as VimwikiImportSettings;
}
export class VimwikiImportSettingTab extends PluginSettingTab {
	constructor(app: ConstructorParameters<typeof PluginSettingTab>[0], public plugin: VimwikiImportPlugin) { super(app,plugin); }
	getSettingDefinitions(): SettingDefinitionItem[] {
		// The product rows, then the "More from NoteMods" card (packages/hello).
		return [...this.productSettingDefinitions(), ...helloSettingItems()];
	}

	productSettingDefinitions(): SettingDefinitionItem[] {
		return [
			{
				name: 'Pro catalog value',
				visible: () => !this.plugin.pro || proNoticeKind(this.plugin.pro) === 'pitch',
				render: (setting: Setting) => {
					setting.settingEl.empty();
					renderProValueCard(setting.settingEl, {
						pluginId: 'vimwiki-import',
						surface: 'settings',
						detail: PRO_UI.proSummary,
						proFeatures: [
							'Map Vimwiki diary files into ISO daily note paths automatically',
							'Generate a saved unresolved-link report across all imported folders',
							'Audit broken wiki targets in one combined Markdown summary note',
						],
					});
				},
			},
			...(this.plugin.pro ? sponsorsSettingItems(this.plugin.pro, PRO_UI) : []),
		];
	}
}
