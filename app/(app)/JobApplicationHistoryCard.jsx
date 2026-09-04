import { View, Text, StyleSheet, Dimensions, Image } from "react-native";
import { useEffect, useState } from "react";
import { useGlobalContext } from "../GlobalContext";

import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    cancelAnimation,
    withDelay
} from "react-native-reanimated";

const defaultPFP =
    "https://t3.ftcdn.net/jpg/00/64/67/80/360_F_64678017_zUpiZFjj04cnLri7oADnyMH0XBYyQghG.jpg";

const windowWidth = Dimensions.get("window").width;

const JobApplicationHistoryCard = (props) => {
    const { theme } = useGlobalContext();
    const isDark = theme === "dark";

    const [img, setImg] = useState(defaultPFP);

    const opacity = useSharedValue(0);

    const checkPhotoExists = async (link) => {
        try {
            const res = await fetch(link, { method: "HEAD" });
            return res.ok;
        } catch (e) {
            return false;
        }
    };

    const getImgLink = async (uid) => {
        if (
            await checkPhotoExists(
                `https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${uid}-profile-picture.png`
            )
        ) {
            setImg(
                `https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${uid}-profile-picture.png`
            );
        } else if (
            await checkPhotoExists(
                `https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${uid}-profile-picture.jpg`
            )
        ) {
            setImg(
                `https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${uid}-profile-picture.jpg`
            );
        } else if (
            await checkPhotoExists(
                `https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${uid}-profile-picture.jpeg`
            )
        ) {
            setImg(
                `https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${uid}-profile-picture.jpeg`
            );
        }
    };

    useEffect(() => {
        if (!props.job) return;

        cancelAnimation(opacity);

        opacity.value = withDelay(
            props.index * 200,
            withTiming(1, { duration: 500 })
        );

        const r = async () => {
            await getImgLink(props.job.poster_uid);
        };

        r();
    }, []);

    const animatedStyle = useAnimatedStyle(() => {
        return {
            opacity: opacity.value,
        };
    });

    const getTime = (created_at) => {
        const past = new Date(created_at);
        const now = new Date();

        const diffInMs = now - past;
        const diffInSeconds = Math.floor(diffInMs / 1000);
        const diffInMinutes = Math.floor(diffInSeconds / 60);
        const diffInHours = Math.floor(diffInMinutes / 60);
        const diffInDays = Math.floor(diffInHours / 24);

        if (diffInSeconds < 60) return `${diffInSeconds}s ago`;
        if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
        if (diffInHours < 24) return `${diffInHours}h ago`;

        return `${diffInDays}d ago`;
    };

    return (
        <Animated.View
            style={[
                styles.container,
                animatedStyle,
                {
                    backgroundColor: isDark ? "#1F1F1F" : "#FFFFFF",
                    borderColor: isDark ? "#2C2C2C" : "#E0E0E0",
                },
            ]}
        >
            <View style={styles.headerRow}>
                <Image source={{ uri: img }} style={styles.pfp} />

                <View style={styles.userInfo}>
                    <Text
                        style={[
                            styles.username,
                            {
                                color: isDark ? "#FFFFFF" : "#222222",
                            },
                        ]}
                        numberOfLines={1}
                    >
                        {props.job.username}
                    </Text>

                    <Text
                        style={[
                            styles.timestamp,
                            {
                                color: isDark ? "#A0A0A0" : "#666666",
                            },
                        ]}
                    >
                        {getTime(props.job.created_at)}
                    </Text>
                </View>
            </View>

            <View
                style={[
                    styles.titleContainer,
                    {
                        borderBottomColor: isDark ? "#2C2C2C" : "#EEEEEE",
                    },
                ]}>
                <Text
                    style={[
                        styles.defaultText,
                        styles.title,
                        {
                            color: isDark ? "#FFFFFF" : "#111111",
                        },
                    ]}
                >
                    {props.job.title}
                </Text>
            </View>

            <View style={styles.descContainer}>
                <Text
                    style={[
                        styles.defaultText,
                        styles.desc,
                        {
                            color: isDark ? "#D0D0D0" : "#444444",
                        },
                    ]}
                >
                    {props.job.description.slice(0, 100) +
                        (props.job.description.length > 100 ? "..." : "")}
                </Text>
            </View>
        </Animated.View>
    );
};

const styles = StyleSheet.create({
    defaultText: {
        fontFamily: "Satoshi-Variable",
    },

    container: {
        width: windowWidth * 0.9,
        borderRadius: 8,
        borderWidth: 1,
        flexDirection: "column",
        marginVertical: 4,
        padding: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.08,
        shadowRadius: 2,
        elevation: 2,
    },

    headerRow: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 10,
    },

    pfp: {
        height: 42,
        width: 42,
        borderRadius: 21,
    },

    userInfo: {
        flex: 1,
        marginLeft: 10,
        flexDirection: "column",
        justifyContent: "center",
    },

    username: {
        fontSize: 14,
        fontWeight: "600",
        fontFamily: "Satoshi-Variable",
    },

    timestamp: {
        fontSize: 12,
        marginTop: 1,
        fontFamily: "Satoshi-Variable",
    },

    titleContainer: {
        width: "100%",
        paddingBottom: 6,
        marginBottom: 6,
        borderBottomWidth: 1,
    },

    title: {
        fontSize: 16,
        fontWeight: "bold",
        textAlign: "left",
        width: "100%",
    },

    descContainer: {
        width: "100%",
    },

    desc: {
        fontSize: 14,
        lineHeight: 20,
        fontWeight: "normal",
        width: "100%",
    },
});

export default JobApplicationHistoryCard;