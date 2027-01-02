export interface PresetConfig {
  style: string
  baseColor: string
  theme: string
  chartColor: string
  font: string
  heading: string
  radius: string
}

export interface PresetCatalog {
  styles: Record<
    string,
    {
      components: Record<string, string>
    }
  >
  tokens: {
    shared: string
    baseColors: Record<string, string>
    accents: Record<string, string>
    charts: Record<string, string>
    fonts: Record<string, string>
    headings: Record<string, string>
    radii: Record<string, string>
  }
  presets: Record<string, PresetConfig>
}
