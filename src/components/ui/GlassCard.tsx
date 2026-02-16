import React, { ReactNode } from 'react';
import { View, StyleSheet, Platform, ViewStyle, StyleProp } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';

interface GlassCardProps {
    children: ReactNode;
    intensity?: number;
    tint?: 'light' | 'dark' | 'default';
    style?: StyleProp<ViewStyle>;
    className?: string;
    variant?: 'default' | 'elevated' | 'accent';
}

/**
 * GlassCard Component - Premium Glassmorphism Design
 * 
 * A beautiful glass card with luminous borders, gradient overlays,
 * and glow effects for a premium appearance.
 */
export function GlassCard({
    children,
    intensity = 60,
    tint = 'dark',
    style,
    className,
    variant = 'default',
}: GlassCardProps) {
    const adjustedIntensity = Platform.OS === 'android' ? intensity * 1.5 : intensity;

    const getGradientColors = () => {
        switch (variant) {
            case 'elevated':
                return [
                    'rgba(139, 92, 246, 0.15)',
                    'rgba(236, 72, 153, 0.08)',
                ];
            case 'accent':
                return [
                    'rgba(139, 92, 246, 0.25)',
                    'rgba(236, 72, 153, 0.15)',
                ];
            default:
                return [
                    'rgba(255, 255, 255, 0.12)',
                    'rgba(255, 255, 255, 0.04)',
                ];
        }
    };

    const getBorderColor = () => {
        switch (variant) {
            case 'elevated':
            case 'accent':
                return 'rgba(139, 92, 246, 0.35)';
            default:
                return 'rgba(255, 255, 255, 0.18)';
        }
    };

    return (
        <View
            style={[
                styles.container,
                { borderColor: getBorderColor() },
                variant === 'accent' && styles.accentShadow,
                style
            ]}
            className={className}
        >
            {/* Blur layer */}
            <BlurView
                intensity={adjustedIntensity}
                tint={tint}
                style={StyleSheet.absoluteFill}
            />

            {/* Gradient overlay */}
            <LinearGradient
                colors={getGradientColors()}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
            />

            {/* Top highlight line */}
            <View style={styles.topHighlight} />

            {/* Content container */}
            <View style={styles.content}>
                {children}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        borderRadius: 24,
        overflow: 'hidden',
        borderWidth: 1,
        shadowColor: '#8b5cf6',
        shadowOffset: {
            width: 0,
            height: 8,
        },
        shadowOpacity: 0.15,
        shadowRadius: 24,
        elevation: 12,
        backgroundColor: Platform.OS === 'android' ? 'rgba(30, 20, 50, 0.75)' : 'transparent',
    },
    accentShadow: {
        shadowOpacity: 0.35,
        shadowColor: '#a855f7',
    },
    topHighlight: {
        position: 'absolute',
        top: 0,
        left: 20,
        right: 20,
        height: 1,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
    },
    content: {
        padding: 20,
    },
});

export default GlassCard;
