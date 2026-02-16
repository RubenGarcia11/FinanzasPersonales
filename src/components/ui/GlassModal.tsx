import React, { ReactNode } from 'react';
import {
    Modal,
    View,
    StyleSheet,
    Pressable,
    Platform,
    Dimensions,
    ViewStyle,
    StyleProp,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withSpring,
    withTiming,
} from 'react-native-reanimated';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface GlassModalProps {
    visible: boolean;
    onClose: () => void;
    children: ReactNode;
    title?: string;
    style?: StyleProp<ViewStyle>;
}

/**
 * GlassModal Component - Premium Design
 * 
 * Beautiful modal with gradient accents, smooth animations,
 * and premium glass effects.
 */
export function GlassModal({
    visible,
    onClose,
    children,
    style,
}: GlassModalProps) {
    const translateY = useSharedValue(SCREEN_HEIGHT);
    const opacity = useSharedValue(0);
    const scale = useSharedValue(0.95);

    React.useEffect(() => {
        if (visible) {
            opacity.value = withTiming(1, { duration: 250 });
            translateY.value = withSpring(0, {
                damping: 25,
                stiffness: 120,
            });
            scale.value = withSpring(1, { damping: 20, stiffness: 150 });
        } else {
            opacity.value = withTiming(0, { duration: 200 });
            translateY.value = withTiming(SCREEN_HEIGHT, { duration: 250 });
            scale.value = withTiming(0.95, { duration: 200 });
        }
    }, [visible]);

    const backdropStyle = useAnimatedStyle(() => ({
        opacity: opacity.value,
    }));

    const modalStyle = useAnimatedStyle(() => ({
        transform: [
            { translateY: translateY.value },
            { scale: scale.value },
        ],
    }));

    return (
        <Modal
            visible={visible}
            transparent
            animationType="none"
            statusBarTranslucent
            onRequestClose={onClose}
        >
            {/* Animated backdrop with blur */}
            <Animated.View style={[styles.backdrop, backdropStyle]}>
                <Pressable style={StyleSheet.absoluteFill} onPress={onClose}>
                    <BlurView
                        intensity={40}
                        tint="dark"
                        style={StyleSheet.absoluteFill}
                    />
                    <View style={styles.backdropOverlay} />
                </Pressable>
            </Animated.View>

            {/* Animated modal content */}
            <Animated.View style={[styles.modalContainer, modalStyle]}>
                <View style={[styles.modalContent, style]}>
                    {/* Glass effect layer */}
                    <BlurView
                        intensity={Platform.OS === 'ios' ? 90 : 100}
                        tint="dark"
                        style={StyleSheet.absoluteFill}
                    />

                    {/* Gradient background */}
                    <LinearGradient
                        colors={[
                            'rgba(139, 92, 246, 0.12)',
                            'rgba(30, 20, 50, 0.9)',
                        ]}
                        start={{ x: 0.5, y: 0 }}
                        end={{ x: 0.5, y: 1 }}
                        style={StyleSheet.absoluteFill}
                    />

                    {/* Top gradient border */}
                    <LinearGradient
                        colors={['#8b5cf6', '#ec4899']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.topGradientBorder}
                    />

                    {/* Content */}
                    <View style={styles.contentContainer}>
                        {/* Handle indicator */}
                        <View style={styles.handleContainer}>
                            <LinearGradient
                                colors={['#8b5cf6', '#ec4899']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                                style={styles.handle}
                            />
                        </View>
                        {children}
                    </View>
                </View>
            </Animated.View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    backdrop: {
        ...StyleSheet.absoluteFillObject,
    },
    backdropOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(10, 10, 18, 0.6)',
    },
    modalContainer: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: Platform.OS === 'android' ? 'rgba(30, 20, 50, 0.95)' : 'transparent',
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        minHeight: 300,
        maxHeight: SCREEN_HEIGHT * 0.85,
        overflow: 'hidden',
        borderWidth: 1,
        borderBottomWidth: 0,
        borderColor: 'rgba(139, 92, 246, 0.25)',
        shadowColor: '#8b5cf6',
        shadowOffset: {
            width: 0,
            height: -8,
        },
        shadowOpacity: 0.3,
        shadowRadius: 24,
        elevation: 24,
    },
    topGradientBorder: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 2,
    },
    contentContainer: {
        padding: 20,
        paddingTop: 16,
    },
    handleContainer: {
        alignItems: 'center',
        marginBottom: 20,
    },
    handle: {
        width: 48,
        height: 5,
        borderRadius: 3,
    },
});

export default GlassModal;
