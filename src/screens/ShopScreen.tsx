/**
 * Sky Pulse — Shop Screen
 *
 * Bird skins, gem packs, IAP products, season pass, weekly free skin.
 * Modern game shop layout with featured banners, horizontal skin carousel,
 * and visually tiered gem packs.
 */

import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Dimensions,
  Modal,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import type {ShopScreenProps} from '@/navigation/types';
import {usePlayerStore} from '@/store/playerSlice';
import {useProgressStore} from '@/store/progressSlice';
import {IAPService, IAP_SKUS} from '@/services/IAPService';
import {AnalyticsService} from '@/services/AnalyticsService';
import {StorageService} from '@/services/StorageService';
import {firestore} from '@/config/firebase';
import {colors, shadows} from '@/theme';
import {getSkinTheme} from '@/theme/skinThemes';
import {BirdStatic} from '@/components/game/Bird';

const {width: SCREEN_WIDTH} = Dimensions.get('window');
const SKIN_CARD_WIDTH = SCREEN_WIDTH * 0.38;

interface ShopItem {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: 'coins' | 'gems' | 'iap';
  iapSku?: string;
  owned?: boolean;
  equipped?: boolean;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  color: string;
}

const RARITY_COLORS = {
  common: '#4A90D9',
  rare: '#A855F7',
  epic: '#F97316',
  legendary: '#FFD700',
} as const;

const SHOP_ITEMS: ShopItem[] = [
  {
    id: 'skin_blue',
    name: 'Blue Jay',
    description: 'Cool blue feathers',
    price: 1500,
    currency: 'coins',
    rarity: 'common',
    color: '#4A90D9',
  },
  {
    id: 'skin_red',
    name: 'Red Robin',
    description: 'Fiery red plumage',
    price: 1500,
    currency: 'coins',
    rarity: 'common',
    color: '#E74C3C',
  },
  {
    id: 'skin_gold',
    name: 'Golden Eagle',
    description: 'Majestic golden skin',
    price: 3000,
    currency: 'coins',
    rarity: 'rare',
    color: '#F1C40F',
  },
  {
    id: 'skin_neon',
    name: 'Neon Bird',
    description: 'Glowing neon effect',
    price: 50,
    currency: 'gems',
    rarity: 'epic',
    color: '#00FFAB',
  },
  {
    id: 'skin_dragon',
    name: 'Dragon Bird',
    description: 'Fire-breathing style',
    price: 100,
    currency: 'gems',
    rarity: 'legendary',
    color: '#FF6B6B',
  },
];

const GEM_PACKS = [
  {sku: IAP_SKUS.GEM_PACK_SMALL, label: '50 Gems', price: '$0.99', gems: 50},
  {sku: IAP_SKUS.GEM_PACK_MEDIUM, label: '250 Gems', price: '$3.99', gems: 250},
  {sku: IAP_SKUS.GEM_PACK_LARGE, label: '1000 Gems', price: '$9.99', gems: 1000},
];

function getWeekNumber(): number {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 1);
  return Math.ceil(((now.getTime() - start.getTime()) / 86400000 + start.getDay() + 1) / 7);
}

const ShopScreen: React.FC<ShopScreenProps> = ({navigation}) => {
  const {
    coins,
    gems,
    ownedSkinIds,
    equippedSkinId,
    spendCoins,
    spendGems,
    unlockSkin,
    equipSkin,
    starterPackPurchased,
    lastPurchaseResult,
    setPurchaseResult,
  } = usePlayerStore();
  const {seasonPass} = useProgressStore();
  const [, setProducts] = useState<any[]>([]);
  const [loadingIAP, setLoadingIAP] = useState(false);
  const [weeklySkin, setWeeklySkin] = useState<{skinId: string; name: string} | null>(null);
  const [weeklyClaimedThisWeek, setWeeklyClaimedThisWeek] = useState(false);
  const [previewSkin, setPreviewSkin] = useState<ShopItem | null>(null);

  // Custom popup state (replaces native Alert)
  interface PopupState {
    visible: boolean;
    icon: string;
    title: string;
    message: string;
    iconBg: string;
    actions: Array<{label: string; primary?: boolean; onPress: () => void}>;
  }
  const [popup, setPopup] = useState<PopupState>({
    visible: false, icon: '', title: '', message: '', iconBg: '', actions: [],
  });
  const closePopup = () => setPopup(p => ({...p, visible: false}));

  useEffect(() => {
    AnalyticsService.trackScreenView('Shop');
    loadProducts();
    loadWeeklySkin();
  }, []);

  // Show success popup when a purchase completes
  useEffect(() => {
    if (!lastPurchaseResult?.success) return;
    const {productId} = lastPurchaseResult;
    const labels: Record<string, {icon: string; title: string; message: string}> = {
      [IAP_SKUS.REMOVE_ADS]: {icon: '🎉', title: 'Ads Removed!', message: 'No more interruptions. Enjoy!'},
      [IAP_SKUS.ZEN_MODE]: {icon: '🧘', title: 'Zen Mode Unlocked!', message: 'Fly free, no obstacles.'},
      [IAP_SKUS.STARTER_PACK]: {icon: '⚡', title: 'Starter Pack!', message: '50 Gems + Pioneer Skin are yours!'},
      [IAP_SKUS.GEM_PACK_SMALL]: {icon: '💎', title: '50 Gems Added!', message: 'Your gems are ready to spend.'},
      [IAP_SKUS.GEM_PACK_MEDIUM]: {icon: '💎', title: '250 Gems Added!', message: 'Nice haul!'},
      [IAP_SKUS.GEM_PACK_LARGE]: {icon: '💎', title: '1000 Gems Added!', message: 'Mega gem drop!'},
      [IAP_SKUS.SEASON_PASS]: {icon: '🏆', title: 'Premium Unlocked!', message: 'Season Pass premium rewards are yours.'},
    };
    const info = labels[productId] ?? {icon: '✅', title: 'Purchase Complete!', message: 'Thanks for your purchase.'};
    setPopup({
      visible: true,
      icon: info.icon,
      title: info.title,
      message: info.message,
      iconBg: colors.success + '20',
      actions: [{label: 'Awesome!', primary: true, onPress: closePopup}],
    });
    setPurchaseResult(null);
  }, [lastPurchaseResult]);

  const loadProducts = async () => {
    setLoadingIAP(true);
    try {
      const p = await IAPService.getAvailableProducts();
      setProducts(p);
    } catch {}
    setLoadingIAP(false);
  };

  const loadWeeklySkin = async () => {
    try {
      const weekNum = getWeekNumber();
      const doc = await firestore().collection('weekly_reward').doc(String(weekNum)).get();
      if (doc.exists) {
        const data = doc.data()!;
        setWeeklySkin({skinId: data.skinId, name: data.name});
        // Check if already claimed this week
        const claimedKey = `@sky_pulse:weekly_claim_${weekNum}`;
        const claimed = await StorageService.getItem(claimedKey);
        setWeeklyClaimedThisWeek(!!claimed);
      }
    } catch (err) {
      console.warn('[Shop] Failed to load weekly skin:', err);
    }
  };

  const onClaimWeeklySkin = async () => {
    if (!weeklySkin || weeklyClaimedThisWeek) return;
    unlockSkin(weeklySkin.skinId);
    equipSkin(weeklySkin.skinId);
    await StorageService.addOwnedSkin(weeklySkin.skinId);
    await StorageService.setEquippedSkin(weeklySkin.skinId);
    const claimedKey = `@sky_pulse:weekly_claim_${getWeekNumber()}`;
    await StorageService.setItem(claimedKey, 'true');
    setWeeklyClaimedThisWeek(true);
    AnalyticsService.trackSkinUnlocked(weeklySkin.skinId);
    setPopup({
      visible: true,
      icon: '🎉',
      title: 'Claimed!',
      message: `${weeklySkin.name} is now yours!`,
      iconBg: colors.success + '20',
      actions: [{label: 'Awesome', primary: true, onPress: closePopup}],
    });
  };

  const onBuySkin = async (item: ShopItem) => {
    if (ownedSkinIds.includes(item.id)) {
      equipSkin(item.id);
      await StorageService.setEquippedSkin(item.id);
      return;
    }

    if (item.currency === 'coins') {
      const ok = spendCoins(item.price);
      if (!ok) {
        setPopup({
          visible: true,
          icon: '🪙',
          title: 'Not Enough Coins',
          message: 'Play more games to earn coins!',
          iconBg: colors.gold + '20',
          actions: [{label: 'OK', primary: true, onPress: closePopup}],
        });
        return;
      }
    } else if (item.currency === 'gems') {
      const ok = spendGems(item.price);
      if (!ok) {
        const needed = item.price - gems;
        const packOptions = GEM_PACKS.filter(p => p.gems >= needed);
        const bestPack = packOptions.length > 0 ? packOptions[0] : GEM_PACKS[GEM_PACKS.length - 1];
        setPopup({
          visible: true,
          icon: '💎',
          title: 'Not Enough Gems',
          message: `You need ${needed} more gems. Get them now?`,
          iconBg: '#A855F720',
          actions: [
            ...GEM_PACKS.map(pack => ({
              label: `${pack.label} — ${pack.price}${pack === bestPack ? ' ★' : ''}`,
              primary: pack === bestPack,
              onPress: () => { closePopup(); onBuyIAP(pack.sku); },
            })),
            {label: 'Cancel', onPress: closePopup},
          ],
        });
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
    } catch {
      setPopup({
        visible: true,
        icon: '⚠️',
        title: 'Purchase Failed',
        message: 'Something went wrong. Please try again.',
        iconBg: colors.accent + '20',
        actions: [{label: 'OK', primary: true, onPress: closePopup}],
      });
    }
  };

  const renderSkinCard = (item: ShopItem) => {
    const owned = ownedSkinIds.includes(item.id);
    const equipped = equippedSkinId === item.id;
    const rarityColor = RARITY_COLORS[item.rarity];

    let skinAccessibilityLabel: string;
    if (equipped) {
      skinAccessibilityLabel = `${item.name} skin. ${item.description}. Currently equipped`;
    } else if (owned) {
      skinAccessibilityLabel = `${item.name} skin. ${item.description}. Owned. Tap to equip`;
    } else {
      const currencyLabel = item.currency === 'coins' ? 'coins' : 'gems';
      skinAccessibilityLabel = `${item.name} skin. ${item.description}. ${item.price} ${currencyLabel}. Tap to buy`;
    }

    return (
      <View
        key={item.id}
        style={[
          styles.skinCard,
          equipped && {borderColor: colors.borderGold, borderWidth: 2},
        ]}
        accessibilityLabel={skinAccessibilityLabel}>
        {/* Rarity indicator line */}
        <View style={[styles.skinRarityLine, {backgroundColor: rarityColor}]} />

        {/* Skin preview area — mini scene with skin's sky + bird */}
        {(() => {
          const theme = getSkinTheme(item.id);
          const bg = theme.backgrounds.day;
          return (
            <View style={[styles.skinPreview, {backgroundColor: bg.sky}]}>
              <View style={[styles.skinPreviewGround, {backgroundColor: bg.ground}]} />
              <View style={{zIndex: 1}}>
                <BirdStatic skinId={item.id} size={44} />
              </View>
            </View>
          );
        })()}

        {/* Info */}
        <Text style={styles.skinName} numberOfLines={1}>{item.name}</Text>
        <Text style={[styles.skinRarityLabel, {color: rarityColor}]}>
          {item.rarity.charAt(0).toUpperCase() + item.rarity.slice(1)}
        </Text>

        {/* View button */}
        <TouchableOpacity
          style={styles.viewButton}
          onPress={() => setPreviewSkin(item)}
          accessibilityLabel={`View ${item.name} skin details`}
          accessibilityRole="button">
          <Text style={styles.viewButtonText}>View</Text>
        </TouchableOpacity>

        {/* Status indicator */}
        {equipped ? (
          <View style={styles.equippedBadge}>
            <Text style={styles.equippedText}>Equipped</Text>
          </View>
        ) : owned ? (
          <View style={styles.ownedChip}>
            <Text style={styles.ownedChipText}>Owned</Text>
          </View>
        ) : (
          <View style={styles.pricePill}>
            <Text style={styles.priceIcon}>{item.currency === 'coins' ? '🪙' : '💎'}</Text>
            <Text style={styles.priceText}>{item.price}</Text>
          </View>
        )}
      </View>
    );
  };

  const seasonXpProgress = seasonPass
    ? Math.min((seasonPass.xp / seasonPass.xpToNextLevel) * 100, 100)
    : 0;

  const previewOwned = previewSkin ? ownedSkinIds.includes(previewSkin.id) : false;
  const previewEquipped = previewSkin ? equippedSkinId === previewSkin.id : false;
  const previewRarityColor = previewSkin ? RARITY_COLORS[previewSkin.rarity] : colors.textTertiary;

  return (
    <SafeAreaView style={styles.container} accessible={true} accessibilityLabel="Shop screen">
      {/* Skin Preview Modal */}
      <Modal
        visible={!!previewSkin}
        transparent
        animationType="fade"
        onRequestClose={() => setPreviewSkin(null)}>
        <View style={styles.previewOverlay}>
          <View style={styles.previewCard}>
            {previewSkin && (
              <>
                {/* Rarity bar */}
                <View style={[styles.previewRarityBar, {backgroundColor: previewRarityColor}]} />

                {/* Close */}
                <TouchableOpacity
                  style={styles.previewClose}
                  onPress={() => setPreviewSkin(null)}
                  accessibilityLabel="Close preview"
                  accessibilityRole="button">
                  <Text style={styles.previewCloseText}>✕</Text>
                </TouchableOpacity>

                {/* Theme scene preview — shows background, pipes, and bird */}
                {(() => {
                  const theme = getSkinTheme(previewSkin.id);
                  const bg = theme.backgrounds.day;
                  return (
                    <View style={[styles.previewScene, {backgroundColor: bg.sky}]}>
                      {/* Horizon band */}
                      <View style={[styles.previewHorizon, {backgroundColor: bg.horizon}]} />
                      {/* Cloud */}
                      <View style={[styles.previewCloud, {backgroundColor: theme.cloud.color, opacity: theme.cloud.opacity}]} />
                      {/* Left pipe pair */}
                      <View style={[styles.previewPipeTop, {backgroundColor: theme.pipe.body}]}>
                        <View style={[styles.previewPipeCap, {backgroundColor: theme.pipe.cap}]} />
                      </View>
                      <View style={[styles.previewPipeBottom, {backgroundColor: theme.pipe.body}]}>
                        <View style={[styles.previewPipeCapTop, {backgroundColor: theme.pipe.cap}]} />
                      </View>
                      {/* Right pipe pair */}
                      <View style={[styles.previewPipeTop2, {backgroundColor: theme.pipe.body}]}>
                        <View style={[styles.previewPipeCap, {backgroundColor: theme.pipe.cap}]} />
                      </View>
                      <View style={[styles.previewPipeBottom2, {backgroundColor: theme.pipe.body}]}>
                        <View style={[styles.previewPipeCapTop, {backgroundColor: theme.pipe.cap}]} />
                      </View>
                      {/* Bird */}
                      <View style={{zIndex: 2}}>
                        <BirdStatic skinId={previewSkin.id} size={48} />
                      </View>
                      {/* Ground */}
                      <View style={[styles.previewGround, {backgroundColor: bg.ground}]} />
                    </View>
                  );
                })()}

                {/* Details */}
                <Text style={styles.previewName}>{previewSkin.name}</Text>
                <View style={[styles.previewRarityChip, {backgroundColor: previewRarityColor + '25'}]}>
                  <View style={[styles.previewRarityDot, {backgroundColor: previewRarityColor}]} />
                  <Text style={[styles.previewRarityText, {color: previewRarityColor}]}>
                    {previewSkin.rarity.charAt(0).toUpperCase() + previewSkin.rarity.slice(1)}
                  </Text>
                </View>
                <Text style={styles.previewDesc}>{previewSkin.description}</Text>

                {/* Action */}
                {previewEquipped ? (
                  <View style={styles.previewEquippedBadge}>
                    <Text style={styles.previewEquippedText}>Currently Equipped</Text>
                  </View>
                ) : previewOwned ? (
                  <TouchableOpacity
                    style={styles.previewEquipBtn}
                    onPress={() => { onBuySkin(previewSkin); setPreviewSkin(null); }}
                    accessibilityLabel={`Equip ${previewSkin.name}`}
                    accessibilityRole="button">
                    <Text style={styles.previewEquipBtnText}>Equip</Text>
                  </TouchableOpacity>
                ) : (
                  <View style={styles.previewActions}>
                    <TouchableOpacity
                      style={styles.previewBuyBtn}
                      onPress={() => { onBuySkin(previewSkin); setPreviewSkin(null); }}
                      accessibilityLabel={`Buy ${previewSkin.name} for ${previewSkin.price} ${previewSkin.currency}`}
                      accessibilityRole="button">
                      <Text style={styles.previewBuyBtnText}>
                        Buy for {previewSkin.currency === 'coins' ? '🪙' : '💎'} {previewSkin.price}
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.previewTryBtn}
                      onPress={() => {
                        const skinId = previewSkin.id;
                        setPreviewSkin(null);
                        navigation.navigate('Game', {
                          mode: 'trial',
                          trialSkinId: skinId,
                          trialObstacleLimit: 5,
                        });
                      }}
                      accessibilityLabel={`Try ${previewSkin.name} skin for 5 obstacles`}
                      accessibilityRole="button">
                      <Text style={styles.previewTryBtnText}>Try for 5 Obstacles</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* Custom Popup Modal */}
      <Modal
        visible={popup.visible}
        transparent
        animationType="fade"
        onRequestClose={closePopup}>
        <View style={styles.popupOverlay}>
          <View style={styles.popupCard}>
            {/* Icon */}
            <View style={[styles.popupIconBox, {backgroundColor: popup.iconBg}]}>
              <Text style={styles.popupIcon}>{popup.icon}</Text>
            </View>
            {/* Title */}
            <Text style={styles.popupTitle}>{popup.title}</Text>
            {/* Message */}
            <Text style={styles.popupMessage}>{popup.message}</Text>
            {/* Actions */}
            <View style={styles.popupActions}>
              {popup.actions.map((action, i) => (
                <TouchableOpacity
                  key={i}
                  style={[
                    styles.popupBtn,
                    action.primary ? styles.popupBtnPrimary : styles.popupBtnSecondary,
                  ]}
                  onPress={action.onPress}
                  accessibilityLabel={action.label}
                  accessibilityRole="button">
                  <Text style={[
                    styles.popupBtnText,
                    action.primary ? styles.popupBtnTextPrimary : styles.popupBtnTextSecondary,
                  ]}>
                    {action.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </Modal>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
          accessibilityLabel="Go back"
          accessibilityRole="button">
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title} accessibilityRole="header">
          Shop
        </Text>
        <View
          style={styles.currencyPill}
          accessibilityLabel={`${coins.toLocaleString()} coins, ${gems} gems`}>
          <View style={styles.currencyItem}>
            <Text style={styles.currencyIcon}>🪙</Text>
            <Text style={styles.currencyValue}>{coins.toLocaleString()}</Text>
          </View>
          <View style={styles.currencyDivider} />
          <View style={styles.currencyItem}>
            <Text style={styles.currencyIcon}>💎</Text>
            <Text style={styles.currencyValue}>{gems}</Text>
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>

        {/* ---- FEATURED BANNERS ---- */}

        {/* Weekly Free Skin */}
        {weeklySkin && (
          <View style={styles.weeklyBanner}>
            <View style={styles.weeklyBadge}>
              <Text style={styles.weeklyBadgeText}>FREE</Text>
            </View>
            <View style={styles.weeklyBody}>
              <View style={styles.weeklyLeft}>
                <Text style={styles.weeklyGift}>🎁</Text>
              </View>
              <View style={styles.weeklyInfo}>
                <Text style={styles.weeklyLabel}>Weekly Reward</Text>
                <Text style={styles.weeklyName}>{weeklySkin.name}</Text>
                <Text style={styles.weeklyTimer}>Refreshes every Monday</Text>
              </View>
              <View style={styles.weeklyAction}>
                {weeklyClaimedThisWeek || ownedSkinIds.includes(weeklySkin.skinId) ? (
                  <View style={styles.claimedChip}>
                    <Text style={styles.claimedChipText}>Claimed</Text>
                  </View>
                ) : (
                  <TouchableOpacity
                    style={styles.claimButton}
                    onPress={onClaimWeeklySkin}
                    accessibilityLabel={`Claim free weekly skin: ${weeklySkin.name}`}
                    accessibilityRole="button">
                    <Text style={styles.claimButtonText}>Claim</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </View>
        )}

        {/* Starter Pack — limited deal */}
        {!starterPackPurchased && (
          <TouchableOpacity
            style={styles.starterBanner}
            onPress={() => setPopup({
              visible: true,
              icon: '⚡',
              title: 'Starter Pack',
              message: '50 Gems + Exclusive Pioneer Skin\nfor just $0.99',
              iconBg: colors.gold + '20',
              actions: [
                {label: 'Buy for $0.99', primary: true, onPress: () => { closePopup(); onBuyIAP(IAP_SKUS.STARTER_PACK); }},
                {label: 'Not Now', onPress: closePopup},
              ],
            })}
            activeOpacity={0.85}
            accessibilityLabel="Starter Pack. 50 gems plus exclusive Pioneer skin. $0.99"
            accessibilityRole="button">
            <View style={styles.starterBadge}>
              <Text style={styles.starterBadgeText}>DEAL</Text>
            </View>
            <View style={styles.starterLeft}>
              <Text style={styles.starterEmoji}>⚡</Text>
            </View>
            <View style={styles.starterInfo}>
              <Text style={styles.starterTitle}>Starter Pack</Text>
              <Text style={styles.starterDesc}>50 Gems + Pioneer Skin</Text>
            </View>
            <View style={styles.starterPriceBox}>
              <Text style={styles.starterPrice}>$0.99</Text>
            </View>
          </TouchableOpacity>
        )}

        {/* ---- SEASON PASS ---- */}
        {seasonPass && (
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Season Pass</Text>
              <View style={[
                styles.tierChip,
                seasonPass.isPremium ? styles.tierChipPremium : styles.tierChipFree,
              ]}>
                <Text style={[
                  styles.tierChipText,
                  seasonPass.isPremium && styles.tierChipTextPremium,
                ]}>
                  {seasonPass.isPremium ? 'Premium' : 'Free'}
                </Text>
              </View>
            </View>
            <View style={[styles.seasonCard, seasonPass.isPremium && styles.seasonCardPremium]}>
              <View style={styles.seasonTop}>
                <Text style={styles.seasonLevelLabel}>Level</Text>
                <Text style={styles.seasonLevelValue}>{seasonPass.level}</Text>
              </View>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, {width: `${seasonXpProgress}%`}]} />
              </View>
              <Text style={styles.xpLabel}>
                {seasonPass.xp} / {seasonPass.xpToNextLevel} XP
              </Text>
              {!seasonPass.isPremium && (
                <TouchableOpacity
                  style={styles.upgradeButton}
                  onPress={() => onBuyIAP(IAP_SKUS.SEASON_PASS)}
                  accessibilityLabel="Upgrade to Premium Season Pass. $3.99"
                  accessibilityRole="button">
                  <Text style={styles.upgradeButtonText}>Upgrade to Premium — $3.99</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}

        {/* ---- BIRD SKINS ---- */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Bird Skins</Text>
            <Text style={styles.sectionCount}>{ownedSkinIds.length}/{SHOP_ITEMS.length}</Text>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.skinCarousel}
            decelerationRate="fast"
            snapToInterval={SKIN_CARD_WIDTH + 12}>
            {SHOP_ITEMS.map(item => renderSkinCard(item))}
          </ScrollView>
        </View>

        {/* ---- OTHER IAP ---- */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Upgrades</Text>
          </View>
          {loadingIAP ? (
            <ActivityIndicator color={colors.gold} accessibilityLabel="Loading in-app purchases" />
          ) : (
            <View style={styles.iapList}>
              <TouchableOpacity
                style={styles.iapCard}
                onPress={() => onBuyIAP(IAP_SKUS.REMOVE_ADS)}
                accessibilityLabel="Remove Ads. No more interruptions, ever. $2.99"
                accessibilityRole="button">
                <View style={[styles.iapIconBox, {backgroundColor: '#FF6B6B20'}]}>
                  <Text style={styles.iapIcon}>🚫</Text>
                </View>
                <View style={styles.iapInfo}>
                  <Text style={styles.iapTitle}>Remove Ads</Text>
                  <Text style={styles.iapDesc}>No more interruptions, ever</Text>
                </View>
                <View style={styles.iapPriceBox}>
                  <Text style={styles.iapPrice}>$2.99</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.iapCard}
                onPress={() => onBuyIAP(IAP_SKUS.ZEN_MODE)}
                accessibilityLabel="Zen Mode. Fly without obstacles. Pure zen. $0.99"
                accessibilityRole="button">
                <View style={[styles.iapIconBox, {backgroundColor: '#87CEEB20'}]}>
                  <Text style={styles.iapIcon}>🧘</Text>
                </View>
                <View style={styles.iapInfo}>
                  <Text style={styles.iapTitle}>Zen Mode</Text>
                  <Text style={styles.iapDesc}>Fly without obstacles. Pure zen.</Text>
                </View>
                <View style={styles.iapPriceBox}>
                  <Text style={styles.iapPrice}>$0.99</Text>
                </View>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Bottom spacer */}
        <View style={{height: 32}} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  // ── Layout ─────────────────────────────────────────────────
  container: {flex: 1, backgroundColor: colors.background},
  scrollContent: {paddingBottom: 16},

  // ── Header ─────────────────────────────────────────────────
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {padding: 8},
  backText: {color: colors.gold, fontSize: 24},
  title: {color: colors.textPrimary, fontSize: 22, fontWeight: '900', letterSpacing: 0.5},
  currencyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 8,
    ...shadows.button,
  },
  currencyItem: {flexDirection: 'row', alignItems: 'center', gap: 4},
  currencyIcon: {fontSize: 14},
  currencyValue: {color: colors.gold, fontWeight: '800', fontSize: 13},
  currencyDivider: {width: 1, height: 14, backgroundColor: colors.border},

  // ── Weekly Banner ──────────────────────────────────────────
  weeklyBanner: {
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 12,
    backgroundColor: colors.surface,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: colors.success,
    ...shadows.card,
  },
  weeklyBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: colors.success,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderBottomLeftRadius: 12,
    zIndex: 1,
  },
  weeklyBadgeText: {color: colors.background, fontWeight: '900', fontSize: 11, letterSpacing: 1},
  weeklyBody: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  weeklyLeft: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: colors.successBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weeklyGift: {fontSize: 28},
  weeklyInfo: {flex: 1},
  weeklyLabel: {color: colors.success, fontSize: 11, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase'},
  weeklyName: {color: colors.textPrimary, fontSize: 17, fontWeight: '800', marginTop: 2},
  weeklyTimer: {color: colors.textTertiary, fontSize: 11, marginTop: 2},
  weeklyAction: {alignItems: 'center'},
  claimedChip: {
    backgroundColor: colors.surfaceLight,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
  },
  claimedChipText: {color: colors.textTertiary, fontWeight: '700', fontSize: 12},
  claimButton: {
    backgroundColor: colors.success,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    ...shadows.button,
  },
  claimButtonText: {color: colors.background, fontWeight: '800', fontSize: 14},

  // ── Starter Pack Banner ────────────────────────────────────
  starterBanner: {
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: colors.accent,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
    ...shadows.card,
  },
  starterBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: colors.gold,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderBottomLeftRadius: 12,
    zIndex: 1,
  },
  starterBadgeText: {color: colors.goldDark, fontWeight: '900', fontSize: 11, letterSpacing: 1},
  starterLeft: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  starterEmoji: {fontSize: 26},
  starterInfo: {flex: 1},
  starterTitle: {color: colors.textPrimary, fontWeight: '900', fontSize: 18},
  starterDesc: {color: 'rgba(255,255,255,0.85)', fontSize: 13, marginTop: 2},
  starterPriceBox: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 14,
  },
  starterPrice: {color: colors.textPrimary, fontWeight: '900', fontSize: 18},

  // ── Section Headers ────────────────────────────────────────
  sectionContainer: {marginTop: 20, paddingHorizontal: 16},
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  sectionTitle: {color: colors.textPrimary, fontSize: 18, fontWeight: '900', letterSpacing: 0.3},
  sectionCount: {color: colors.textTertiary, fontSize: 13, fontWeight: '600'},

  // ── Season Pass ────────────────────────────────────────────
  seasonCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 20,
    ...shadows.card,
  },
  seasonCardPremium: {borderWidth: 1.5, borderColor: colors.borderGold},
  tierChip: {paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10},
  tierChipFree: {backgroundColor: colors.surfaceLight},
  tierChipPremium: {backgroundColor: colors.gold},
  tierChipText: {color: colors.textTertiary, fontWeight: '700', fontSize: 11},
  tierChipTextPremium: {color: colors.goldDark},
  seasonTop: {flexDirection: 'row', alignItems: 'baseline', gap: 6, marginBottom: 14},
  seasonLevelLabel: {color: colors.textTertiary, fontSize: 13, fontWeight: '600'},
  seasonLevelValue: {color: colors.gold, fontSize: 32, fontWeight: '900'},
  progressTrack: {
    height: 10,
    backgroundColor: colors.surfaceLight,
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: 6,
  },
  progressFill: {height: '100%', backgroundColor: colors.gold, borderRadius: 5},
  xpLabel: {color: colors.textTertiary, fontSize: 11, textAlign: 'right', marginBottom: 14},
  upgradeButton: {
    backgroundColor: colors.gold,
    padding: 14,
    borderRadius: 24,
    alignItems: 'center',
    ...shadows.glow,
  },
  upgradeButtonText: {color: colors.goldDark, fontWeight: '900', fontSize: 15},

  // ── Skin Carousel ──────────────────────────────────────────
  skinCarousel: {paddingRight: 16, gap: 12},
  skinCard: {
    width: SKIN_CARD_WIDTH,
    backgroundColor: colors.surface,
    borderRadius: 20,
    overflow: 'hidden',
    alignItems: 'center',
    paddingBottom: 14,
    ...shadows.card,
  },
  skinRarityLine: {width: '100%', height: 3},
  skinPreview: {
    width: '100%',
    height: 90,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  skinPreviewGround: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 14,
  },
  skinName: {color: colors.textPrimary, fontWeight: '800', fontSize: 14, marginBottom: 2},
  skinRarityLabel: {fontSize: 10, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 10},
  equippedBadge: {
    backgroundColor: colors.gold,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 14,
  },
  equippedText: {color: colors.goldDark, fontWeight: '800', fontSize: 12},
  viewButton: {
    backgroundColor: colors.surfaceLight,
    paddingHorizontal: 20,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 8,
  },
  viewButtonText: {color: colors.textSecondary, fontWeight: '700', fontSize: 12},
  ownedChip: {
    backgroundColor: colors.surfaceLight,
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 12,
  },
  ownedChipText: {color: colors.textTertiary, fontWeight: '700', fontSize: 11},
  pricePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    gap: 4,
  },
  priceIcon: {fontSize: 13},
  priceText: {color: colors.gold, fontWeight: '800', fontSize: 13},

  // ── IAP Cards ──────────────────────────────────────────────
  iapList: {gap: 10},
  iapCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: 14,
    gap: 12,
    ...shadows.card,
  },
  iapIconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iapIcon: {fontSize: 22},
  iapInfo: {flex: 1},
  iapTitle: {color: colors.textPrimary, fontWeight: '800', fontSize: 15},
  iapDesc: {color: colors.textTertiary, fontSize: 12, marginTop: 2},
  iapPriceBox: {
    backgroundColor: colors.surfaceLight,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 14,
  },
  iapPrice: {color: colors.gold, fontWeight: '800', fontSize: 15},

  // ── Skin Preview Modal ─────────────────────────────────────
  previewOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  previewCard: {
    width: '100%',
    maxWidth: 320,
    backgroundColor: colors.surface,
    borderRadius: 24,
    overflow: 'hidden',
    alignItems: 'center',
    ...shadows.modal,
  },
  previewRarityBar: {width: '100%', height: 4},
  previewClose: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  previewCloseText: {color: colors.textSecondary, fontSize: 16, fontWeight: '700'},
  // Scene preview — mini gameplay scene
  previewScene: {
    width: '100%',
    height: 170,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewHorizon: {
    position: 'absolute',
    bottom: '25%',
    left: 0,
    right: 0,
    height: '30%',
    opacity: 0.3,
  },
  previewCloud: {
    position: 'absolute',
    top: 20,
    right: 30,
    width: 50,
    height: 16,
    borderRadius: 8,
  },
  previewPipeTop: {
    position: 'absolute',
    left: 40,
    top: 0,
    width: 28,
    height: 55,
    borderRadius: 3,
  },
  previewPipeBottom: {
    position: 'absolute',
    left: 40,
    bottom: 20,
    width: 28,
    height: 55,
    borderRadius: 3,
  },
  previewPipeCap: {
    position: 'absolute',
    bottom: 0,
    left: -4,
    right: -4,
    height: 10,
    borderRadius: 3,
  },
  previewPipeCapTop: {
    position: 'absolute',
    top: 0,
    left: -4,
    right: -4,
    height: 10,
    borderRadius: 3,
  },
  previewPipeTop2: {
    position: 'absolute',
    right: 30,
    top: 0,
    width: 28,
    height: 40,
    borderRadius: 3,
  },
  previewPipeBottom2: {
    position: 'absolute',
    right: 30,
    bottom: 20,
    width: 28,
    height: 70,
    borderRadius: 3,
  },
  previewGround: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 20,
  },
  previewName: {
    color: colors.textPrimary,
    fontSize: 22,
    fontWeight: '900',
    marginTop: 16,
  },
  previewRarityChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
    marginTop: 8,
    gap: 6,
  },
  previewRarityDot: {width: 8, height: 8, borderRadius: 4},
  previewRarityText: {fontSize: 12, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase'},
  previewDesc: {
    color: colors.textSecondary,
    fontSize: 14,
    textAlign: 'center',
    marginTop: 10,
    paddingHorizontal: 24,
    lineHeight: 20,
  },
  previewEquippedBadge: {
    backgroundColor: colors.surfaceLight,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 20,
    marginTop: 20,
    marginBottom: 24,
  },
  previewEquippedText: {color: colors.gold, fontWeight: '800', fontSize: 14},
  previewEquipBtn: {
    backgroundColor: colors.gold,
    paddingHorizontal: 40,
    paddingVertical: 14,
    borderRadius: 24,
    marginTop: 20,
    marginBottom: 24,
    ...shadows.glow,
  },
  previewEquipBtnText: {color: colors.goldDark, fontWeight: '900', fontSize: 16},
  previewActions: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 24,
    gap: 10,
    width: '100%',
    paddingHorizontal: 24,
  },
  previewBuyBtn: {
    backgroundColor: colors.gold,
    paddingVertical: 14,
    borderRadius: 24,
    alignItems: 'center',
    width: '100%',
    ...shadows.glow,
  },
  previewBuyBtnText: {color: colors.goldDark, fontWeight: '900', fontSize: 16},
  previewTryBtn: {
    backgroundColor: colors.surfaceLight,
    paddingVertical: 12,
    borderRadius: 24,
    alignItems: 'center',
    width: '100%',
    borderWidth: 1,
    borderColor: colors.border,
  },
  previewTryBtnText: {color: colors.textSecondary, fontWeight: '700', fontSize: 14},

  // ── Custom Popup Modal ───────────────────────────────────
  popupOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  popupCard: {
    width: '100%',
    maxWidth: 300,
    backgroundColor: colors.surface,
    borderRadius: 24,
    alignItems: 'center',
    paddingTop: 28,
    paddingBottom: 20,
    paddingHorizontal: 24,
    ...shadows.modal,
  },
  popupIconBox: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  popupIcon: {fontSize: 32},
  popupTitle: {
    color: colors.textPrimary,
    fontSize: 20,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 8,
  },
  popupMessage: {
    color: colors.textSecondary,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  popupActions: {
    width: '100%',
    gap: 8,
  },
  popupBtn: {
    paddingVertical: 13,
    borderRadius: 20,
    alignItems: 'center',
    width: '100%',
  },
  popupBtnPrimary: {
    backgroundColor: colors.gold,
    ...shadows.button,
  },
  popupBtnSecondary: {
    backgroundColor: colors.surfaceLight,
    borderWidth: 1,
    borderColor: colors.border,
  },
  popupBtnText: {
    fontWeight: '800',
    fontSize: 14,
  },
  popupBtnTextPrimary: {color: colors.goldDark},
  popupBtnTextSecondary: {color: colors.textSecondary},
});

export default ShopScreen;
