"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import {
  DEFAULT_GLOBAL_CONFIG,
  formatCurrency,
  SUPPORTED_CURRENCIES,
} from "@/lib/utils";

const CURRENCY_STORAGE_KEY = "arike_collections_currency_v1";
const CURRENCY_EVENT = "arike-currency-changed";

function subscribeCurrency(callback) {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e) => {
    if (!e.key || e.key === CURRENCY_STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(CURRENCY_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CURRENCY_EVENT, callback);
  };
}

function getCurrencySnapshot() {
  if (typeof window === "undefined") return "NGN";
  try {
    return window.localStorage.getItem(CURRENCY_STORAGE_KEY) || "NGN";
  } catch {
    return "NGN";
  }
}

function getServerCurrencySnapshot() {
  return "NGN";
}

const CurrencyContext = createContext({
  currency: "NGN",
  setCurrency: () => {},
  enabledCurrencies: SUPPORTED_CURRENCIES,
  rates: DEFAULT_GLOBAL_CONFIG.rates,
  switcherEnabled: true,
  formatMoney: (amount) => formatCurrency(amount, "NGN"),
  isBaseNaira: true,
});

export function CurrencyProvider({
  children,
  globalConfig = DEFAULT_GLOBAL_CONFIG,
}) {
  const rawCode = useSyncExternalStore(
    subscribeCurrency,
    getCurrencySnapshot,
    getServerCurrencySnapshot
  );

  const switcherEnabled =
    globalConfig?.currency_switcher_enabled !== undefined
      ? Boolean(globalConfig.currency_switcher_enabled)
      : true;

  const allowedCodes = useMemo(() => {
    const list = Array.isArray(globalConfig?.enabled_currencies)
      ? globalConfig.enabled_currencies
      : DEFAULT_GLOBAL_CONFIG.enabled_currencies;
    return list.includes("NGN") ? list : ["NGN", ...list];
  }, [globalConfig?.enabled_currencies]);

  const currency =
    switcherEnabled && allowedCodes.includes(rawCode) ? rawCode : "NGN";

  const rates = useMemo(
    () => ({
      ...DEFAULT_GLOBAL_CONFIG.rates,
      ...(globalConfig?.rates || {}),
      NGN: 1,
    }),
    [globalConfig?.rates]
  );

  const enabledCurrencies = useMemo(
    () =>
      SUPPORTED_CURRENCIES.filter((item) => allowedCodes.includes(item.code)),
    [allowedCodes]
  );

  const setCurrency = useCallback(
    (nextCode) => {
      if (typeof window === "undefined") return;
      const valid = allowedCodes.includes(nextCode) ? nextCode : "NGN";
      try {
        window.localStorage.setItem(CURRENCY_STORAGE_KEY, valid);
        window.dispatchEvent(new Event(CURRENCY_EVENT));
      } catch {
        // Ignore storage errors
      }
    },
    [allowedCodes]
  );

  const formatMoney = useCallback(
    (amountNgn, overrideCode) =>
      formatCurrency(amountNgn, overrideCode || currency, rates),
    [currency, rates]
  );

  const value = useMemo(
    () => ({
      currency,
      setCurrency,
      enabledCurrencies,
      rates,
      switcherEnabled,
      formatMoney,
      isBaseNaira: currency === "NGN",
    }),
    [
      currency,
      setCurrency,
      enabledCurrencies,
      rates,
      switcherEnabled,
      formatMoney,
    ]
  );

  return (
    <CurrencyContext.Provider value={value}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  return useContext(CurrencyContext);
}
