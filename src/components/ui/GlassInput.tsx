import React, { useState } from 'react';
import {
    TextInput,
    View,
    Text,
    StyleSheet,
    Platform,
    TextInputProps,
    ViewStyle,
    StyleProp,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    interpolateColor,
} from 'react-native-reanimated';

interface GlassInputProps extends TextInputProps {
    label?: string;
    error?: string;
    containerStyle?: StyleProp<ViewStyle>;
    icon?: React.ReactNode;
}

/**
 * GlassInput Component - Premium Design
 * 
 * Beautiful glass input with animated focus states,
 * gradient borders, and smooth transitions.
 */
export function GlassInput({
    label,
    error,
    containerStyle,
    style,
    onFocus,
    onBlur,
    icon,
    ...props
}: GlassInputProps) {
    const [isFocused, setIsFocused] = useState(false);
    const focusAnim = useSharedValue(0);

    const handleFocus = (e: any) => {
        setIsFocused(true);
        focusAnim.value = withTiming(1, { duration: 200 });
        onFocus?.(e);
    };

    const handleBlur = (e: any) => {
        setIsFocused(false);
        focusAnim.value = withTiming(0, { duration: 200 });
        onBlur?.(e);
    };

    const animatedBorderStyle = useAnimatedStyle(() => ({
        borderColor: error
            ? '#f43f5e'
            : interpolateColor(
                focusAnim.value,
                [0, 1],
                ['rgba(255, 255, 255, 0.15)', '#8b5cf6']
            ),
        shadowOpacity: focusAnim.value * 0.3,
    }));

    return (
        <View style={[styles.container, containerStyle]}>
            {label && (
                <Text style={[
                    styles.label,
                    error && styles.labelError,
                    isFocused && styles.labelFocused
                ]}>
                    {label}
                </Text>
            )}

            <Animated.View style={[styles.inputWrapper, animatedBorderStyle]}>
                {Platform.OS === 'ios' && (
                    <BlurView
                        intensity={50}
                        tint="dark"
                        style={StyleSheet.absoluteFill}
                    />
                )}

                {/* Subtle gradient background */}
                <LinearGradient
                    colors={[
                        'rgba(255, 255, 255, 0.08)',
                        'rgba(255, 255, 255, 0.02)',
                    ]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={StyleSheet.absoluteFill}
                />

                {icon && <View style={styles.iconContainer}>{icon}</View>}

                <TextInput
                    {...props}
                    style={[styles.input, icon && styles.inputWithIcon, style]}
                    placeholderTextColor="rgba(255, 255, 255, 0.35)"
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                />
            </Animated.View>

            {error && (
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>⚠ {error}</Text>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginVertical: 10,
    },
    label: {
        color: 'rgba(255, 255, 255, 0.75)',
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 10,
        marginLeft: 4,
        letterSpacing: 0.3,
    },
    labelError: {
        color: '#fb7185',
    },
    labelFocused: {
        color: '#a78bfa',
    },
    inputWrapper: {
        borderRadius: 16,
        borderWidth: 1.5,
        overflow: 'hidden',
        backgroundColor: Platform.OS === 'android' ? 'rgba(30, 20, 50, 0.75)' : 'transparent',
        flexDirection: 'row',
        alignItems: 'center',
        shadowColor: '#8b5cf6',
        shadowOffset: { width: 0, height: 0 },
        shadowRadius: 12,
        elevation: 4,
    },
    iconContainer: {
        paddingLeft: 16,
        paddingRight: 4,
    },
    input: {
        color: '#ffffff',
        fontSize: 16,
        padding: 18,
        minHeight: 56,
        flex: 1,
    },
    inputWithIcon: {
        paddingLeft: 8,
    },
    errorContainer: {
        marginTop: 6,
        marginLeft: 4,
    },
    errorText: {
        color: '#fb7185',
        fontSize: 13,
        fontWeight: '500',
    },
});

export default GlassInput;
