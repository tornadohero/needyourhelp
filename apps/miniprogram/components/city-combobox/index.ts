import { cityInputText, searchCities } from '../../src/core/cities';
import type { CityOption } from '../../src/core/cities';

interface CityComboboxData {
  text: string;
  options: CityOption[];
  open: boolean;
}

interface CityComboboxProperties {
  [name: string]: WechatMiniprogram.Component.AllProperty;
  code: { type: StringConstructor; value: string };
  placeholder: { type: StringConstructor; value: string };
}

interface CityComboboxMethods {
  [name: string]: WechatMiniprogram.Component.MethodOption[string];
  exactMatch(): CityOption | undefined;
  applyTypedText(): void;
  pick(option: CityOption): void;
  onFocus(): void;
  onInput(event: WechatMiniprogram.Input): void;
  onBlur(): void;
  onPick(event: WechatMiniprogram.TouchEvent): void;
  onConfirm(): void;
}

interface CityComboboxCustom {
  blurTimer?: ReturnType<typeof setTimeout>;
}

/**
 * A text box you can type into *and* pick from: Chinese name, pinyin or code
 * all filter the same national city list. The page keeps only the code — the
 * server-facing value — and this component owns the human-readable text.
 */
Component<CityComboboxData, CityComboboxProperties, CityComboboxMethods, CityComboboxCustom>({
  properties: {
    code: { type: String, value: '' },
    placeholder: { type: String, value: '城市（可选，输入可搜索）' },
  },

  data: {
    text: '',
    options: [] as CityOption[],
    open: false,
  },

  observers: {
    // An exact typing match updates the code while the user types; keep the
    // dropdown open instead of collapsing on every property change.
    code(value: string): void {
      const label = cityInputText(value);
      if (this.data.text !== label) {
        this.setData({ text: label });
      }
    },
  },

  methods: {
    /** Only a full city name / pinyin / code counts as typed input. */
    exactMatch(): CityOption | undefined {
      const query = this.data.text.trim().toLowerCase();
      if (query === '') {
        return undefined;
      }
      const match = searchCities(query, 1)[0];
      if (
        match !== undefined &&
        (match.name.toLowerCase() === query ||
          match.pinyin === query ||
          match.code.toLowerCase() === query)
      ) {
        return match;
      }
      return undefined;
    },

    /**
     * Typing is a first-class way to choose: an exact city name, pinyin or code
     * commits on Enter/blur. Anything else falls back to the stored code — the
     * component never invents a code the server would not recognise.
     */
    applyTypedText(): void {
      const query = this.data.text.trim();
      if (query === '') {
        if (String(this.data.code) !== '') {
          this.triggerEvent('change', { code: '' });
        }
        this.setData({ text: '', options: [], open: false });
        return;
      }

      const match = this.exactMatch();
      if (match !== undefined) {
        this.pick(match);
        return;
      }
      this.setData({ text: cityInputText(String(this.data.code)), options: [], open: false });
    },

    pick(option: CityOption): void {
      if (this.blurTimer !== undefined) {
        clearTimeout(this.blurTimer);
        this.blurTimer = undefined;
      }
      const unchanged = option.code === String(this.data.code);
      this.setData({ text: option.name, options: [], open: false });
      if (!unchanged) {
        this.triggerEvent('change', { code: option.code });
      }
    },

    onFocus(): void {
      if (this.blurTimer !== undefined) {
        clearTimeout(this.blurTimer);
        this.blurTimer = undefined;
      }
      this.setData({ open: true, options: searchCities(this.data.text) });
    },

    onInput(event: WechatMiniprogram.Input): void {
      const text = String(event.detail.value ?? '');
      this.setData({ text, options: searchCities(text), open: true });
      // Commit immediately for an exact match, so tapping Save right after
      // typing never races the delayed blur handler.
      if (text.trim() === '' && String(this.data.code) !== '') {
        this.triggerEvent('change', { code: '' });
      } else {
        const match = this.exactMatch();
        if (match !== undefined && match.code !== String(this.data.code)) {
          this.triggerEvent('change', { code: match.code });
        }
      }
    },

    // Tapping an option blurs the input first, so close on a short delay: the
    // option's tap has time to fire and choose the city.
    onBlur(): void {
      this.blurTimer = setTimeout(() => {
        this.applyTypedText();
        this.blurTimer = undefined;
      }, 150);
    },

    onPick(event: WechatMiniprogram.TouchEvent): void {
      const dataset = event.currentTarget.dataset;
      this.pick({
        code: String(dataset.code ?? ''),
        name: String(dataset.name ?? ''),
        pinyin: String(dataset.pinyin ?? ''),
        province: String(dataset.province ?? ''),
      });
    },

    onConfirm(): void {
      const first = this.data.options[0];
      if (first !== undefined) {
        this.pick(first);
      } else {
        this.applyTypedText();
      }
    },
  },
});
