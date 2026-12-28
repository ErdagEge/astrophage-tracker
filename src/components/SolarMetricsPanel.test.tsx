import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import SolarMetricsPanel from './SolarMetricsPanel';
import * as nasaService from '../services/nasaPowerService';

// Mock the chart component to avoid requiring a canvas implementation in JSDOM
jest.mock('react-chartjs-2', () => ({
  Line: () => <div data-testid="mock-line-chart" />,
}));

jest.mock('../services/nasaPowerService');

const mockedFetch = nasaService.fetchSolarIrradiance as jest.MockedFunction<
  typeof nasaService.fetchSolarIrradiance
>;

describe('SolarMetricsPanel date range', () => {
  beforeEach(() => {
    jest.useFakeTimers().setSystemTime(new Date('2024-01-02T00:00:00Z'));
    mockedFetch.mockResolvedValue({
      properties: { parameter: { ALLSKY_SFC_SW_DWN: {} } },
    });
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.resetAllMocks();
  });

  it('calls fetchSolarIrradiance with correct three-month range', async () => {
    render(<SolarMetricsPanel latitude={1} longitude={2} />);

    await waitFor(() => {
      expect(mockedFetch).toHaveBeenCalled();
    });

    expect(mockedFetch).toHaveBeenCalledWith(1, 2, '20230930', '20231230', expect.any(AbortSignal));
  });
});

it('clears obsolete warnings after failure and recovers on retry', async () => {
  const readings = {
    properties: { parameter: { ALLSKY_SFC_SW_DWN: { 20240101: 4, 20240108: 2 } } },
  };
  mockedFetch
    .mockResolvedValueOnce(readings)
    .mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValueOnce(readings);

  const { rerender } = render(<SolarMetricsPanel latitude={1} longitude={2} />);
  await screen.findByText(/Containment failure/, { selector: 'strong' });
  rerender(<SolarMetricsPanel latitude={3} longitude={4} />);
  await screen.findByText(/Could not load/);
  expect(screen.queryByText(/Containment failure/)).toBeNull();
  expect(screen.queryByTestId('mock-line-chart')).toBeNull();
  rerender(<SolarMetricsPanel latitude={5} longitude={6} />);
  await screen.findByTestId('mock-line-chart');
  expect(screen.queryByText(/Could not load/)).toBeNull();
});

it('cancels the previous request and handles empty data', async () => {
  mockedFetch.mockClear();
  mockedFetch
    .mockImplementationOnce(() => new Promise(() => {}))
    .mockResolvedValueOnce({ properties: { parameter: { ALLSKY_SFC_SW_DWN: {} } } });
  const { rerender } = render(<SolarMetricsPanel latitude={1} longitude={2} />);
  const signal = mockedFetch.mock.calls[0][4];
  rerender(<SolarMetricsPanel latitude={3} longitude={4} />);
  expect(signal.aborted).toBe(true);
  await screen.findByText(/No readings/);
  expect(screen.queryByTestId('mock-line-chart')).toBeNull();
});

it('keeps the selected date and full baseline across modes and chart ranges', async () => {
  mockedFetch.mockClear();
  mockedFetch.mockResolvedValueOnce({
    properties: {
      parameter: {
        ALLSKY_SFC_SW_DWN: {
          20240101: 2,
          20240102: 2,
          20240108: 1,
          20240109: 3,
        },
      },
    },
  });
  const props = { latitude: 1, longitude: 2 };
  const { rerender } = render(<SolarMetricsPanel {...props} />);
  await screen.findByTestId('mock-line-chart');
  fireEvent.click(screen.getByText('7D'));
  fireEvent.click(screen.getByRole('button', { name: /Containment failure/ }));
  expect(screen.getByText(/Selected reading/).textContent).toContain('08 Jan 2024');
  expect(screen.getByText('7-day comparison').parentElement?.hasAttribute('open')).toBe(true);
  rerender(<SolarMetricsPanel {...props} fiction={false} />);
  expect(screen.queryByText('Mission log')).toBeNull();
  expect(screen.getByText('Observation summary')).toBeTruthy();
  expect(screen.getByText('-50.00%', { selector: '.delta' })).toBeTruthy();
  expect(mockedFetch).toHaveBeenCalledTimes(1);
});

it('retries only the failed comparison and keeps the primary chart visible', async () => {
  mockedFetch.mockClear();
  const data = (value: number) => ({
    properties: { parameter: { ALLSKY_SFC_SW_DWN: { 20240109: value } } },
  });
  mockedFetch
    .mockResolvedValueOnce(data(2))
    .mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValueOnce(data(5));
  const network = {
    station: { name: 'First', lat: 1, lon: 2 },
    comparison: { name: 'Second', lat: 3, lon: 4 },
    track: jest.fn(),
    compare: jest.fn(),
  };
  render(<SolarMetricsPanel latitude={1} longitude={2} network={network} />);
  const retry = await screen.findByText('Retry comparison');
  expect(screen.getByTestId('mock-line-chart')).toBeTruthy();
  fireEvent.click(retry);
  await screen.findByText('+3.00 kWh/m²/day');
  expect(mockedFetch.mock.calls.map((args) => args[0])).toEqual([1, 3, 3]);
});
