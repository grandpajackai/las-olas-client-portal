import { expect, test, type Page } from '@playwright/test';

const shots = '/opt/cursor/artifacts';

async function enter(page: Page) {
  await page.goto('/las-olas-client-portal/');
  await expect(page.getByRole('button', { name: 'Enter the preview' })).toBeVisible({ timeout: 30000 });
  await page.getByRole('button', { name: 'Enter the preview' }).click();
  await expect(page.getByText('Peace of mind, on board.')).toBeVisible();
}

async function openSection(page: Page, project: string, section: 'Requests' | 'Approvals' | 'Schedule' | 'Documents') {
  if (project === 'desktop') {
    await page.getByRole('button', { name: new RegExp(section) }).click();
    return;
  }
  if (section === 'Requests') {
    await page.getByRole('button', { name: 'Requests', exact: true }).click();
    return;
  }
  await page.getByRole('button', { name: 'More', exact: true }).click();
  const label = {
    Approvals: 'Estimates & approvals',
    Schedule: /schedule/i,
    Documents: 'Vessel documents',
  }[section];
  await page.getByRole('button', { name: label }).click();
}

test('plan calculator, add-ons, and the existing owner flows', async ({ page }, testInfo) => {
  const project = testInfo.project.name;
  await enter(page);
  await expect(page.getByTestId('home-plan-price')).toContainText('Basic management');
  await expect(page.getByTestId('home-plan-price')).toContainText('$5,040.00');
  await expect(page.getByTestId('home-plan-price')).toContainText('/ month');
  await expect(page.locator('body')).not.toContainText('Complete Management');
  await expect(page.locator('body')).not.toContainText('Coastal Care');
  await expect(page.locator('body')).not.toContainText('Sportfish Care');
  await expect(page.getByText('Onboard assessment and inspection')).toBeVisible();
  await expect(page.getByText('Three exterior washes')).toBeVisible();
  await expect(page.getByText('24 hours')).toBeVisible();
  await page.screenshot({ path: `${shots}/home_plan_${project}_1440.png`.replace('_1440', project === 'mobile' ? '_390' : '_1440') });
  await page.getByTestId('owners').scrollIntoViewIfNeeded();
  await expect(page.getByText('Captain', { exact: true })).toBeVisible();
  await expect(page.getByText('Mechanic', { exact: true })).toBeVisible();
  await expect(page.getByText('Name and photograph to come.')).toBeVisible();
  await page.screenshot({ path: `${shots}/home_owners_${project}.png` });

  await page.getByRole('button', { name: 'See the plan' }).click();
  await expect(page.getByText('Priced by the foot.')).toBeVisible();
  const length = page.getByLabel('Length in feet');
  const result = page.getByTestId('plan-result');

  await length.fill('');
  await expect(result).toContainText('Enter a length');
  await length.fill('abc');
  await expect(result).toContainText('For example, 52');
  await length.fill('20');
  await expect(result).toContainText('$1,000.00');
  await expect(result).toContainText('20–under 40');
  await expect(result).toContainText('6 hours');
  await expect(result).not.toContainText('Draft');
  await length.fill('39.9');
  await expect(result).toContainText('$1,995.00');
  await expect(result).toContainText('20–under 40');
  await length.fill('40');
  await expect(result).toContainText('$2,400.00');
  await expect(result).toContainText('40–under 60');
  await expect(result).toContainText('8 hours');
  await length.fill('60');
  await expect(result).toContainText('$4,200.00');
  await expect(result).toContainText('60–80');
  await expect(result).toContainText('Draft');
  await length.fill('80');
  await expect(result).toContainText('$5,600.00');
  await expect(result).toContainText('60–80');
  await length.fill('81');
  await expect(result).toContainText('Custom quote');
  await expect(result).not.toContainText('$');
  await length.fill('20.5');
  await expect(result).toContainText('$1,025.00');

  await length.fill('72');
  await page.getByRole('button', { name: 'Add one Extra exterior wash down' }).click();
  await page.getByRole('button', { name: 'Add one Extra exterior wash down' }).click();
  const total = page.getByTestId('plan-total');
  await expect(total).toContainText('Monthly program fee');
  await expect(total).toContainText('$5,040.00');
  await expect(total).toContainText('Add-ons, per visit');
  await expect(total).toContainText('$1,152.00');
  await expect(total).toContainText('Combined total');
  await expect(total).toContainText('$6,192.00');
  await result.scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${shots}/plan_quote_${project}.png` });
  await total.scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${shots}/plan_total_${project}.png` });

  await page.getByRole('button', { name: 'Request these add-ons' }).click();
  await expect(page.getByText('Consider it in hand.')).toBeVisible();
  await expect(page.getByText(/Add-on care · Serenity/)).toBeVisible();

  await openSection(page, project, 'Approvals');
  await expect(page.getByText('Before the work begins.')).toBeVisible();
  await page.getByText('Port raw-water pump seal replacement').click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByText('$845.00', { exact: true })).toBeVisible();
  await expect(dialog.getByText('No payment is collected.')).toBeVisible();
  await page.getByRole('button', { name: 'Close dialog' }).click();

  await openSection(page, project, 'Schedule');
  await expect(page.getByText('On the horizon.')).toBeVisible();
  await page.getByRole('button', { name: 'All visits' }).click();
  await expect(page.getByText('Weekly care & systems check')).toBeVisible();

  await openSection(page, project, 'Documents');
  await expect(page.getByText(/Systems inspection/)).toBeVisible();

  await openSection(page, project, 'Requests');
  await expect(page.getByText('Port raw-water pump seal')).toBeVisible();

  await page.getByRole('button', { name: /Switch vessel/ }).click();
  await page.getByRole('button', { name: 'Select Solstice' }).click();
  await page.getByRole('button', { name: /Home/ }).click();
  await expect(page.getByTestId('home-plan-price')).toContainText('$2,580.00');

  if (project === 'desktop') {
    await page.getByRole('button', { name: 'Account settings' }).click();
  } else {
    await page.getByRole('button', { name: 'More', exact: true }).click();
    await page.getByRole('button', { name: 'Account & preferences' }).click();
  }
  await page.getByRole('button', { name: 'Sign out of the portal' }).click();
  await page.getByRole('button', { name: 'Explore as Management' }).click();
  await page.getByRole('button', { name: 'Enter the preview' }).click();
  await expect(page.getByRole('heading', { name: 'Every detail, accounted for.' })).toBeVisible();
  await expect(page.getByText('$5,040.00 / month')).toBeVisible();
  await expect(page.getByText('$2,580.00 / month')).toBeVisible();
  await expect(page.getByText('$4,480.00 / month')).toBeVisible();
});
