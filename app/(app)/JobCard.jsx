import { View, Text, StyleSheet, Dimensions, Pressable, Image } from "react-native";
import { useEffect } from "react";
import x from "../../assets/icons/xred.png";
import edit from "../../assets/icons/edit.png";
import Animated, { useSharedValue, useAnimatedStyle, withTiming, cancelAnimation, withDelay } from "react-native-reanimated";
import { useGlobalContext } from "../GlobalContext";

const { width: windowWidth, height: windowHeight } = Dimensions.get('window');

const JobCard = (props) => {
    const { theme } = useGlobalContext();
    const isDark = theme === "dark";

    const opacity = useSharedValue(0);
    const translateY = useSharedValue(20);

    useEffect(() => {
        if (!props.job) return;
        opacity.value = withDelay(props.index * 100, withTiming(1, { duration: 500 }));
        translateY.value = withDelay(props.index * 100, withTiming(0, { duration: 500 }));
    }, []);

    const animatedStyle = useAnimatedStyle(() => ({
        opacity: opacity.value,
        transform: [{ translateY: translateY.value }],
    }));

    return (
        <Animated.View style={[
            styles.container, 
            animatedStyle, 
            { 
                backgroundColor: isDark ? "#1F1F1F" : "#FFFFFF",
                borderColor: isDark ? "#333" : "#E0E0E0"
            }
        ]}>
            <View style={styles.header}>
                <Text style={[styles.title, { color: isDark ? "#FFFFFF" : "#111111" }]}>
                    {props.job.title}
                </Text>
            </View>
            
            <View style={styles.descContainer}>
                <Text style={[styles.desc, { color: isDark ? "#AAAAAA" : "#666666" }]}>
                    {props.job.description.slice(0, 100) + (props.job.description.length > 100 ? "..." : "")}
                </Text>
            </View>

            <View style={styles.footer}>
                <Pressable style={styles.actionBtn}>
                    <Image source={edit} style={[styles.icon, { tintColor: isDark ? "#FFF" : "#000" }]} />
                </Pressable>
                <Pressable style={styles.actionBtn}>
                    <Image source={x} style={styles.icon} />
                </Pressable>
            </View>
        </Animated.View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: windowWidth * 0.9,
        padding: 20,
        marginVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 3,
    },
    header: {
        marginBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: "rgba(0,0,0,0.1)",
        paddingBottom: 10,
    },
    title: {
        fontSize: 20,
        fontWeight: "800",
        fontFamily: "Satoshi-Variable",
    },
    descContainer: {
        marginBottom: 15,
    },
    desc: {
        fontSize: 15,
        lineHeight: 22,
        fontFamily: "Satoshi-Variable",
    },
    footer: {
        flexDirection: "row",
        justifyContent: "flex-end",
        gap: 15,
    },
    actionBtn: {
        width: 36,
        height: 36,
        justifyContent: "center",
        alignItems: "center",
    },
    icon: {
        width: 20,
        height: 20,
        resizeMode: "contain",
    }
});

export default JobCard;