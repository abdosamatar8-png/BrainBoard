import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import Purchases, { CustomerInfo, LOG_LEVEL } from 'react-native-purchases';
import { Platform } from 'react-native';
import { StorageKeys } from '../storage/asyncStorage';
import { REVENUECAT_API_KEY_ANDROID, REVENUECAT_API_KEY_IOS } from '@env';

export type SubscriptionTier = 'free' | 'premium';

type SubscriptionState = {
  tier: SubscriptionTier;
  customerInfo: CustomerInfo | null;
  isPremium: boolean;
  initialize: () => Promise<void>;
  refresh: () => Promise<void>;
  purchaseMonthly: () => Promise<void>;
  purchaseYearly: () => Promise<void>;
};

type PersistState = Pick<SubscriptionState, 'tier'>;

const monthlyProductId = 'studypilot_premium_monthly';
const yearlyProductId = 'studypilot_premium_yearly';

export const useSubscriptionStore = create<SubscriptionState>()(
  persist(
    (set, get) => ({
      tier: 'free',
      customerInfo: null,
      isPremium: false,
      initialize: async () => {
        const apiKey =
          Platform.OS === 'ios' ? REVENUECAT_API_KEY_IOS : REVENUECAT_API_KEY_ANDROID;
        Purchases.setLogLevel(LOG_LEVEL.WARN);
        await Purchases.configure({ apiKey });
        const info = await Purchases.getCustomerInfo();
        const isPremium = Object.values(info.entitlements.active).some(
          (e) => e.productIdentifier === monthlyProductId || e.productIdentifier === yearlyProductId
        );
        set({ customerInfo: info, isPremium, tier: isPremium ? 'premium' : 'free' });
      },
      refresh: async () => {
        const info = await Purchases.getCustomerInfo();
        const isPremium = Object.values(info.entitlements.active).some(
          (e) => e.productIdentifier === monthlyProductId || e.productIdentifier === yearlyProductId
        );
        set({ customerInfo: info, isPremium, tier: isPremium ? 'premium' : 'free' });
      },
      purchaseMonthly: async () => {
        const offerings = await Purchases.getOfferings();
        const packageToBuy =
          offerings.current?.availablePackages.find(
            (p) => p.product.identifier === monthlyProductId
          ) ?? offerings.current?.monthly;
        if (!packageToBuy) {
          throw new Error('Monthly subscription unavailable');
        }
        const { customerInfo } = await Purchases.purchasePackage(packageToBuy);
        const isPremium = Object.values(customerInfo.entitlements.active).length > 0;
        set({
          customerInfo,
          isPremium,
          tier: isPremium ? 'premium' : 'free'
        });
      },
      purchaseYearly: async () => {
        const offerings = await Purchases.getOfferings();
        const packageToBuy =
          offerings.current?.availablePackages.find(
            (p) => p.product.identifier === yearlyProductId
          ) ?? offerings.current?.annual;
        if (!packageToBuy) {
          throw new Error('Yearly subscription unavailable');
        }
        const { customerInfo } = await Purchases.purchasePackage(packageToBuy);
        const isPremium = Object.values(customerInfo.entitlements.active).length > 0;
        set({
          customerInfo,
          isPremium,
          tier: isPremium ? 'premium' : 'free'
        });
      }
    }),
    {
      name: StorageKeys.SUBSCRIPTION,
      partialize: (state): PersistState => ({
        tier: state.tier
      })
    }
  )
);



