/**
 * Sky Pulse — Reusable Button Component
 */

import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
  type TextStyle,
  ActivityIndicator,
} from 'react-native';
import Animated, {useSharedValue, useAnimatedStyle, withSpring} from 'react-native-reanimated';
import {AudioService} from '@/services/AudioService';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

export const Button: React.FC<ButtonProps> = ({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  style,
  textStyle,
}) => {
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{scale: scale.value}],
  }));

  const handlePress = () => {
    if (disabled || loading) return;
    AudioService.playSFX('button_click');
    scale.value = withSpring(0.93, {}, () => {
      scale.value = withSpring(1);
    });
    onPress();
  };

  return (
    <Animated.View style={animStyle}>
      <TouchableOpacity
        style={[
          styles.base,
          styles[variant],
          styles[`size_${size}`],
          (disabled || loading) && styles.disabled,
          style,
        ]}
        onPress={handlePress}
        activeOpacity={0.8}
        disabled={disabled || loading}>
        {loading ? (
          <ActivityIndicator color={variant === 'primary' ? '#1a1a2e' : '#FFD700'} />
        ) : (
          <Text style={[styles.label, styles[`label_${variant}`], textStyle]}>{label}</Text>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: {
    backgroundColor: '#FFD700',
    shadowColor: '#FFD700',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  secondary: {backgroundColor: '#16213E'},
  danger: {backgroundColor: '#FF6B6B'},
  ghost: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: '#FFD700',
  },
  size_sm: {paddingHorizontal: 20, paddingVertical: 8},
  size_md: {paddingHorizontal: 32, paddingVertical: 14},
  size_lg: {paddingHorizontal: 48, paddingVertical: 18, width: '100%'},
  disabled: {opacity: 0.5},
  label: {fontWeight: '800', fontSize: 16},
  label_primary: {color: '#1a1a2e'},
  label_secondary: {color: '#A8DADC'},
  label_danger: {color: 'white'},
  label_ghost: {color: '#FFD700'},
});
