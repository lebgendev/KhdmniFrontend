import { View, Text, StyleSheet } from "react-native";
import { useEffect } from "react";
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    withDelay,
    withSequence,
    cancelAnimation,
} from "react-native-reanimated";
import { useGlobalContext } from "./GlobalContext";


const Success = (props) => {

    const { theme } = useGlobalContext();
    const isDark = theme === "dark";

    const opacity = useSharedValue(0);
    const translateY = useSharedValue(-80);
    const scale = useSharedValue(0.96);

    useEffect(() => {

        if (!props.success) return;
        if (!props.success.message || props.success.message.length === 0) return;

        cancelAnimation(opacity);
        cancelAnimation(translateY);
        cancelAnimation(scale);

        opacity.value = withSequence(
            withTiming(1, { duration: 250 }),
            withDelay(
                2200,
                withTiming(0, { duration: 350 })
            )
        );

        translateY.value = withSequence(
            withTiming(0, { duration: 350 }),
            withDelay(
                2100,
                withTiming(-30, { duration: 300 })
            )
        );

        scale.value = withSequence(
            withTiming(1, { duration: 350 }),
            withDelay(
                2100,
                withTiming(0.98, { duration: 300 })
            )
        );

    }, [props.success]);


    const animatedStyle = useAnimatedStyle(() => ({
        opacity: opacity.value,
        transform: [
            { translateY: translateY.value },
            { scale: scale.value }
        ],
    }));


    return (
        <Animated.View
            pointerEvents="none"
            style={[
                styles.container,
                {
                    backgroundColor: isDark ? "#1F1F1F" : "#FFFFFF",
                    borderColor: isDark ? "#2C2C2C" : "#E0E0E0",
                },
                animatedStyle
            ]}
        >

            <View style={styles.iconContainer}>
                <Text style={styles.checkmark}>✓</Text>
            </View>

            <View style={styles.textContainer}>
                <Text
                    style={[
                        styles.title,
                        { color: isDark ? "#FFFFFF" : "#111111" }
                    ]}
                >
                    Success
                </Text>

                <Text
                    style={[
                        styles.message,
                        { color: isDark ? "#AAAAAA" : "#666666" }
                    ]}
                    numberOfLines={2}
                >
                    {props.success.message}
                </Text>
            </View>

        </Animated.View>
    );
};


const styles = StyleSheet.create({

    container: {
        position: "absolute",
        top: 50,
        alignSelf: "center",

        width: "88%",
        maxWidth: 520,
        minHeight: 64,

        flexDirection: "row",
        alignItems: "center",

        paddingVertical: 11,
        paddingHorizontal: 14,

        borderRadius: 16,
        borderWidth: 1,

        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.10,
        shadowRadius: 12,

        elevation: 5,

        zIndex: 100,
    },

    iconContainer: {
        width: 38,
        height: 38,

        borderRadius: 19,

        justifyContent: "center",
        alignItems: "center",

        backgroundColor: "#E9F9EF",

        marginRight: 12,
    },

    checkmark: {
        color: "#22A45A",
        fontSize: 20,
        fontWeight: "bold",
        lineHeight: 22,
    },

    textContainer: {
        flex: 1,
        justifyContent: "center",
    },

    title: {
        fontFamily: "Satoshi-Variable",
        fontSize: 14,
        fontWeight: "700",

        marginBottom: 2,
    },

    message: {
        fontFamily: "Satoshi-Variable",
        fontSize: 13,
        lineHeight: 18,
    },

});


export default Success;
