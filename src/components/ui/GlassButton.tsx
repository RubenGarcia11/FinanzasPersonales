import React from 'react';
import {
    Pressable,
    Text,
    StyleSheet,
    Platform,
    ActivityIndicator,
    ViewStyle,
    TextStyle,
    StyleProp,
    View,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withSpring,
    withTiming,
    interpolate,
} from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface GlassButtonProps {
    onPress: () => void;
    title: string;
    variant?: 'primary' | 'secondary' | 'danger' | 'success';
    size?: 'small' | 'medium' | 'large';
    disabled?: boolean;
    loading?: boolean;
    style?: StyleProp<ViewStyle>;
    textStyle?: StyleProp<TextStyle>;
    className?: string;
    icon?: React.ReactNode;
}

const variantConfig = {
    primary: {
        gradient: ['#8b5cf6', '#ec4899'] as const,
        glowColor: '#a855f7',
        text: '#ffffff',
    },
    secondary: {
        gradient: ['rgba(255, 255, 255, 0.15)', 'rgba(255, 255, 255, 0.05)'] as const,
        glowColor: 'rgba(255, 255, 255, 0.2)',
        text: '#ffffff',
    },
    danger: {
        gradient: ['#f43f5e', '#fb7185'] as const,
        glowColor: '#f43f5e',
        text: '#ffffff',
    },
    success: {
        gradient: ['#10b981', '#34d399'] as const,
        glowColor: '#10b981',
        text: '#ffffff',
    },
};

const sizeStyles = {
    small: {
        paddingVertical: 10,
        paddingHorizontal: 20,
        fontSize: 14,
        borderRadius: 12,
    },
    medium: {
        paddingVertical: 14,
        paddingHorizontal: 28,
        fontSize: 16,
        borderRadius: 14,
    },
    large: {
        paddingVertical: 18,
        paddingHorizontal: 36,
        fontSize: 18,
        borderRadius: 16,
    },
};

/**
 * GlassButton Component - Premium Design
 * 
 * Beautiful button with gradient backgrounds, glow effects,
 * and smooth press animations.
 */
export function GlassButton({
    onPress,
    title,
    variant = 'primary',
    size = 'medium',
    disabled = false,
    loading = false,
    style,
    textStyle,
    className,
    icon,
}: GlassButtonProps) {
    const scale = useSharedValue(1);
    const glow = useSharedValue(0);
    const config = variantConfig[variant];
    const sizeStyle = sizeStyles[size];

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
    }));

    const glowAnimatedStyle = useAnimatedStyle(() => ({
        opacity: interpolate(glow.value, [0, 1], [0.3, 0.6]),
        transform: [{ scale: interpolate(glow.value, [0, 1], [1, 1.1]) }],
    }));

    const handlePressIn = () => {
        scale.value = withSpring(0.96, { damping: 15, stiffness: 400 });
        glow.value = withTiming(1, { duration: 150 });
    };

    const handlePressOut = () => {
        scale.value = withSpring(1, { damping: 15, stiffness: 400 });
        glow.value = withTiming(0, { duration: 200 });
    };

    const isDisabled = disabled || loading;

    return (
        <AnimatedPressable
            onPress={onPress}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            disabled={isDisabled}
            style={[
                styles.container,
                {
                    borderRadius: sizeStyle.borderRadius,
                    opacity: isDisabled ? 0.5 : 1,
                },
                animatedStyle,
                style,
            ]}
            className={className}
        >
            {/* Glow effect layer */}
            {variant !== 'secondary' && (
                <Animated.View
                    style={[
                        styles.glowLayer,
                        {
                            backgroundColor: config.glowColor,
                            borderRadius: sizeStyle.borderRadius + 4,
                        },
                        glowAnimatedStyle,
                    ]}
                />
            )}

            {/* Gradient background */}
            <LinearGradient
                colors={config.gradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[
                    styles.gradient,
                    {
                        paddingVertical: sizeStyle.paddingVertical,
                        paddingHorizontal: sizeStyle.paddingHorizontal,
                        borderRadius: sizeStyle.borderRadius,
                    },
                ]}
            >
                {/* Top shine effect */}
                <View style={[styles.shine, { borderRadius: sizeStyle.borderRadius }]} />

                {loading ? (
                    <ActivityIndicator color={config.text} size="small" />
                ) : (
                    <View style={styles.contentRow}>
                        {icon && <View style={styles.iconContainer}>{icon}</View>}
                        <Text
                            style={[
                                styles.text,
                                { color: config.text, fontSize: sizeStyle.fontSize },
                                textStyle,
                            ]}
                        >
                            {title}
                        </Text>
                    </View>
                )}
            </LinearGradient>
        </AnimatedPressable>
    );
}

const styles = StyleSheet.create({
    container: {
        overflow: 'visible',
    },
    glowLayer: {
        position: 'absolute',
        top: -4,
        left: -4,
        right: -4,
        bottom: -4,
        opacity: 0.3,
    },
    gradient: {
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 12,
        elevation: 6,
    },
    shine: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '50%',
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
    },
    contentRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    iconContainer: {
        marginRight: 8,
    },
    text: {
        fontWeight: '700',
        letterSpacing: 0.5,
    },
});

export default GlassButton;
