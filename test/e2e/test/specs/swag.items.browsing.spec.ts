import SwagOverviewPage from '../page-objects/SwagOverviewPage';
import InventoryToolbarPage from '../page-objects/InventoryToolbarPage';
import {setTestContext} from '../helpers/index';
import {LOGIN_USERS, PAGES} from '../configs/e2eConstants';

const open = async (query = '') => {
    await setTestContext({user: LOGIN_USERS.STANDARD, path: `${PAGES.SWAG_ITEMS}${query}`});
    // Reset any saved sort preference from earlier tests to the default
    await browser.execute('localStorage.setItem("inventory-sort", "az");');
    await browser.refresh();
    await SwagOverviewPage.waitForIsShown();
};

describe('COSPACE-371 Inventory browsing', () => {
    it('should filter by keyword (debounced) and sync the q param', async () => {
        await open();
        await InventoryToolbarPage.searchFor('onesie');

        await browser.waitUntil(async () => (await SwagOverviewPage.getAmount()) === 1);
        await expect(await InventoryToolbarPage.getProductNames()).toEqual(['Sauce Labs Onesie']);
        await expect((await InventoryToolbarPage.getUrlParams()).get('q')).toEqual('onesie');
    });

    it('should show an empty state when nothing matches', async () => {
        await open('?q=zzzz');
        await expect($('[data-test="inventory-empty"]')).toBeDisplayed();
        await expect(await SwagOverviewPage.getAmount()).toEqual(0);
    });

    it('should filter by price range and sync the URL', async () => {
        await open();
        await InventoryToolbarPage.setPriceRange('10', '15.99');

        await browser.waitUntil(async () => (await SwagOverviewPage.getAmount()) === 2);
        const params = await InventoryToolbarPage.getUrlParams();
        await expect(params.get('minPrice')).toEqual('10');
        await expect(params.get('maxPrice')).toEqual('15.99');
    });

    it('should show a validation error when min is greater than max', async () => {
        await open();
        await InventoryToolbarPage.setPriceRange('20', '10');

        await expect(await InventoryToolbarPage.getErrorText()).toContain('Maximum price');
        await expect(await SwagOverviewPage.getAmount()).toEqual(6);
    });

    it('should persist the sort order across reloads', async () => {
        await open();
        await InventoryToolbarPage.sortBy('hilo');
        await expect((await InventoryToolbarPage.getProductNames())[0]).toEqual('Sauce Labs Fleece Jacket');

        // Reload without the sort query param: the saved preference applies
        await browser.url(PAGES.SWAG_ITEMS);
        await SwagOverviewPage.waitForIsShown();
        await expect((await InventoryToolbarPage.getProductNames())[0]).toEqual('Sauce Labs Fleece Jacket');
    });

    it('should restore state from the URL', async () => {
        await open('?q=shirt&sort=za');
        await expect(await InventoryToolbarPage.getSearchValue()).toEqual('shirt');
        const names = await InventoryToolbarPage.getProductNames();
        await expect(names).toHaveLength(2);
        await expect(names[0] >= names[1]).toBe(true);
    });

    it('should clear search and price filters with Clear all', async () => {
        await open('?q=shirt&minPrice=10&maxPrice=20&sort=za');
        await InventoryToolbarPage.clearAll();

        await browser.waitUntil(async () => (await SwagOverviewPage.getAmount()) === 6);
        const params = await InventoryToolbarPage.getUrlParams();
        await expect(params.get('q')).toBeNull();
        await expect(params.get('minPrice')).toBeNull();
        await expect(params.get('sort')).toEqual('za');
    });
});
