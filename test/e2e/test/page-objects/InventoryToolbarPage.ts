import BasePage from './BasePage';

class InventoryToolbarPage extends BasePage {
    constructor() {
        super('[data-test="inventory-toolbar"]');
    }

    private get search() { return $('[data-test="inventory-search"]'); }
    private get minPrice() { return $('[data-test="inventory-min-price"]'); }
    private get maxPrice() { return $('[data-test="inventory-max-price"]'); }
    private get clearAllButton() { return $('[data-test="inventory-clear-all"]'); }
    private get error() { return $('[data-test="inventory-filter-error"]'); }
    private get sortSelect() { return $('[data-test="product-sort-container"]'); }

    async searchFor(text: string) {
        await this.search.setValue(text);
    }

    async setPriceRange(min: string, max: string) {
        await this.minPrice.setValue(min);
        await this.maxPrice.setValue(max);
    }

    async sortBy(key: 'az' | 'za' | 'lohi' | 'hilo') {
        await this.sortSelect.selectByAttribute('value', key);
    }

    async clearAll() {
        await this.clearAllButton.click();
    }

    async getErrorText(): Promise<string> {
        return (await this.error.isExisting()) ? this.error.getText() : '';
    }

    async getSearchValue(): Promise<string> {
        return this.search.getValue();
    }

    async getProductNames(): Promise<string[]> {
        const names = await $$('[data-test="inventory-item-name"]');
        return Promise.all(names.map((n) => n.getText()));
    }

    async getUrlParams(): Promise<URLSearchParams> {
        return new URL(await browser.getUrl()).searchParams;
    }
}

export default new InventoryToolbarPage();
