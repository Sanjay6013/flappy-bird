/**
 * Sky Pulse — Shop Screen
 *
 * Bird skins + IAP products.
 */

import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import type {ShopScreenProps} from '@/navigation/types';
import {usePlayerStore} from '@/store/playerSlice';
import {IAPService, IAP_SKUS} from '@/services/IAPService';
import {AnalyticsService} from '@/services/AnalyticsService';
import {StorageService} from '@/services/StorageService';

interface ShopItem {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: 'coins' | 'gems' | 'iap';
  iapSku?: string;
  owned?: boolean;
  equipped?: boolean;
}

const SHOP_ITEMS: ShopItem[] = [
  {id: 'skin_blue', name: 'Blue Jay', description: 'Cool blue feathers', price: 500, currency: 'coins'},
  {id: 'skin_red', name: 'Red Robin', description: 'Fiery red plumage', price: 500, currency: 'coins'},
  {id: 'skin_gold', name: 'Golden Eagle', description: 'Majestic golden skin', price: 1000, currency: 'coins'},
  {id: 'skin_neon', name: 'Neon Bird', description: 'Glowing neon effect', price: 50, currency: 'gems'},
  {id: 'skin_dragon', name: 'Dragon Bird', description: 'Fire-breathing style', price: 100, currency: 'gems'},
];

const ShopScreen: React.FC<ShopScreenProps> = ({navigation, route}) => {
  const {coins, gems, ownedSkinIds, equippedSkinId, spendCoins, spendGems, unlockSkin, equipSkin} =
    usePlayerStore();
  const [products, setProducts] = useState<any[]>([]);
  const [loadingIAP, setLoadingIAP] = useState(false);

  useEffect(() => {
    AnalyticsService.trackScreenView('Shop');
    loadProducts();
  }, []);

  const loadProducts = async () => {
    setLoadingIAP(true);
    try {
      const p = await IAPService.getAvailableProducts();
      setProducts(p);
    } catch {}
    setLoadingIAP(false);
  };

  const onBuySkin = async (item: ShopItem) => {
    if (ownedSkinIds.includes(item.id)) {
      // Equip
      equipSkin(item.id);
      await StorageService.setEquippedSkin(item.id);
      return;
    }

    if (item.currency === 'coins') {
      const ok = spendCoins(item.price);
      if (!ok) {
        Alert.alert('Not enough coins', 'Play more games to earn coins!');
        return;
      }
    } else if (item.currency === 'gems') {
      const ok = spendGems(item.price);
      if (!ok) {
        Alert.alert('Not enough gems', 'Earn gems by reaching score milestones!');
        return;
      }
    }

    unlockSkin(item.id);
    equipSkin(item.id);
    await StorageService.addOwnedSkin(item.id);
    await StorageService.setEquippedSkin(item.id);
    AnalyticsService.trackSkinUnlocked(item.id);
  };

  const onBuyIAP = async (sku: string) => {
    try {
      await IAPService.purchase(sku);
    } catch (error) {
      Alert.alert('Purchase failed', 'Please try again.');
    }
  };

  const renderSkin = ({item}: {item: ShopItem}) => {
    const owned = ownedSkinIds.includes(item.id);
    const equipped = equippedSkinId === item.id;
    return (
      <TouchableOpacity
        style={[styles.skinCard, equipped && styles.skinCardEquipped]}
        onPress={() => onBuySkin(item)}>
        <Text style={styles.skinEmoji}>🐦</Text>
        <Text style={styles.skinName}>{item.name}</Text>
        <Text style={styles.skinDesc}>{item.description}</Text>
        {equipped ? (
          <View style={styles.equippedBadge}>
            <Text style={styles.equippedText}>Equipped</Text>
          </View>
        ) : owned ? (
          <View style={styles.ownedBadge}>
            <Text style={styles.ownedText}>Equip</Text>
          </View>
        ) : (
          <View style={styles.priceBadge}>
            <Text style={styles.priceText}>
              {item.currency === 'coins' ? '🪙' : '💎'} {item.price}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Shop</Text>
        <View style={styles.currencyHeader}>
          <Text style={styles.currencyText}>🪙 {coins.toLocaleString()}</Text>
          <Text style={styles.currencyText}>💎 {gems}</Text>
        </View>
      </View>

      <FlatList
        ListHeaderComponent={
          <>
            <Text style={styles.sectionTitle}>Bird Skins</Text>
          </>
        }
        data={SHOP_ITEMS}
        keyExtractor={item => item.id}
        renderItem={renderSkin}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.list}
        ListFooterComponent={
          <View style={styles.iapSection}>
            <Text style={styles.sectionTitle}>Remove Ads & More</Text>
            {loadingIAP ? (
              <ActivityIndicator color="#FFD700" />
            ) : (
              <>
                <TouchableOpacity
                  style={styles.iapButton}
                  onPress={() => onBuyIAP(IAP_SKUS.REMOVE_ADS)}>
                  <Text style={styles.iapTitle}>Remove Ads</Text>
                  <Text style={styles.iapDesc}>No more interruptions, ever</Text>
                  <Text style={styles.iapPrice}>$2.99</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.iapButton}
                  onPress={() => onBuyIAP(IAP_SKUS.ZEN_MODE)}>
                  <Text style={styles.iapTitle}>Zen Mode</Text>
                  <Text style={styles.iapDesc}>Fly without obstacles. Pure zen.</Text>
                  <Text style={styles.iapPrice}>$0.99</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.iapButton, styles.iapButtonGold]}
                  onPress={() => onBuyIAP(IAP_SKUS.SEASON_PASS)}>
                  <Text style={styles.iapTitle}>Season Pass</Text>
                  <Text style={styles.iapDesc}>8 weeks of exclusive rewards</Text>
                  <Text style={styles.iapPrice}>$3.99</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#1a1a2e'},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  backButton: {padding: 8},
  backText: {color: '#FFD700', fontSize: 24},
  title: {color: 'white', fontSize: 20, fontWeight: '800'},
  currencyHeader: {flexDirection: 'row', gap: 8},
  currencyText: {color: '#FFD700', fontWeight: '700', fontSize: 13},
  list: {padding: 16},
  sectionTitle: {
    color: 'white',
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 16,
    marginTop: 8,
  },
  row: {gap: 12, marginBottom: 12},
  skinCard: {
    flex: 1,
    backgroundColor: '#16213E',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },
  skinCardEquipped: {borderWidth: 2, borderColor: '#FFD700'},
  skinEmoji: {fontSize: 40, marginBottom: 8},
  skinName: {color: 'white', fontWeight: '700', fontSize: 14},
  skinDesc: {color: '#A8DADC', fontSize: 11, textAlign: 'center', marginVertical: 6},
  equippedBadge: {backgroundColor: '#FFD700', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12},
  equippedText: {color: '#1a1a2e', fontWeight: '700', fontSize: 12},
  ownedBadge: {backgroundColor: '#0F3460', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12},
  ownedText: {color: '#A8DADC', fontWeight: '700', fontSize: 12},
  priceBadge: {backgroundColor: '#0F3460', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12},
  priceText: {color: '#FFD700', fontWeight: '700', fontSize: 12},
  iapSection: {marginTop: 8},
  iapButton: {
    backgroundColor: '#16213E',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iapButtonGold: {borderWidth: 1.5, borderColor: '#FFD700'},
  iapTitle: {color: 'white', fontWeight: '700', fontSize: 16, flex: 1},
  iapDesc: {color: '#A8DADC', fontSize: 12, flex: 2},
  iapPrice: {color: '#FFD700', fontWeight: '800', fontSize: 16},
});

export default ShopScreen;
