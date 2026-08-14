import { Dimensions, View, Text, StyleSheet, TextInput, ScrollView, Pressable, Image } from "react-native"
import { useEffect, useState } from "react";
import * as SecureStore from "expo-secure-store"
import x from "../../assets/icons/x.png"

import Animated, { useSharedValue, useAnimatedStyle, withTiming, runOnJS } from "react-native-reanimated";
import { BASE_URL } from "../../src/config/BASE_URL";
import { useGlobalContext } from "../GlobalContext";

const { width: windowWidth, height: windowHeight } = Dimensions.get('window');

const AddJobMenu = (props) => {
    const { theme } = useGlobalContext();
    const isDark = theme === "dark";
    
    const height = useSharedValue(0);
    const [loading, setLoading] = useState(false);
    const [title, setTitle] = useState("");
    const [desc, setDesc] = useState("");

    useEffect(() => {
        height.value = withTiming(windowHeight * 0.9, { duration: 400 });
    }, []);

    const animatedStyle = useAnimatedStyle(() => ({
        height: height.value,
        position: 'absolute',
        bottom: 0,
    }));

    const leave = () => {
        height.value = withTiming(0, { duration: 400 }, (finished) => {
            if (finished && props.cancel) runOnJS(props.cancel)();
        });
    };

    const add = async () => {
        if (!title.trim() || !desc.trim()) {
            props.setErrorMessage({ message: "Every box should be filled!" });
            return;
        }

        setLoading(true);

        try {
            const accessToken = await SecureStore.getItemAsync("user_access_token");
            if (accessToken) {
                const res = await fetch(`${BASE_URL}/addJob`, {
                    method: "POST",
                    headers: {
                        'Authorization': `Bearer ${accessToken}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ title, description: desc })
                });
                if (res.ok) {
                    const t = await res.json();
                    props.setJobs(t);
                    setLoading(false);
                    leave();
                    return;
                }
            }

            const refreshToken = await SecureStore.getItemAsync("user_refresh_token");
            if (refreshToken) {
                const res = await fetch(`${BASE_URL}/addJob`, {
                    method: "POST",
                    headers: {
                        'Authorization': `Bearer ${refreshToken}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ title, description: desc })
                });
                if (res.ok) {
                    const t = await res.json();
                    props.setJobs(t);
                    setLoading(false);
                    leave();
                    return;
                } else {
                    const r = await res.text();
                    props.setErrorMessage({ message: r });
                    setLoading(false);
                }
            }

            await Promise.all([
                SecureStore.deleteItemAsync("user_access_token"),
                SecureStore.deleteItemAsync("user_refresh_token")
            ]);
            setLoading(false);
            leave();
        } catch (e) {
            setLoading(false);
            console.error(e);
        }
    };

    return (
        <Animated.View style={[styles.container, animatedStyle, { backgroundColor: isDark ? "#121212" : "#FFFFFF" }]}>
            <View style={styles.header}>
                <Text style={[styles.headerText, { color: isDark ? "#FFF" : "#000" }]}>Create Job Posting</Text>
                <Pressable onPress={leave} hitSlop={20}>
                    <Image source={x} style={{ height: 24, width: 24, tintColor: isDark ? "#FFF" : "#000" }} />
                </Pressable>
            </View>

            <ScrollView contentContainerStyle={styles.inner}>
                <Text style={[styles.label, { color: isDark ? "#AAA" : "#666" }]}>Job Title</Text>
                <TextInput 
                    value={title} 
                    onChangeText={setTitle} 
                    style={[styles.input, { color: isDark ? "#FFF" : "#000", borderColor: isDark ? "#333" : "#DDD" }]} 
                    maxLength={50} 
                    placeholder="e.g. Senior Software Engineer"
                    placeholderTextColor={isDark ? "#555" : "#AAA"}
                />

                <Text style={[styles.label, { color: isDark ? "#AAA" : "#666" }]}>Description</Text>
                <TextInput 
                    value={desc} 
                    onChangeText={setDesc} 
                    multiline 
                    maxLength={1000} 
                    placeholder="Describe requirements and challenges..."
                    placeholderTextColor={isDark ? "#555" : "#AAA"} 
                    style={[styles.input, styles.textArea, { color: isDark ? "#FFF" : "#000", borderColor: isDark ? "#333" : "#DDD" }]}
                />

                <Pressable onPress={add} disabled={loading} style={[styles.btn, { backgroundColor: isDark ? "#FFF" : "#000" }]}>
                    <Text style={{ fontSize: 18, fontWeight: "700", color: isDark ? "#000" : "#FFF" }}>
                        {loading ? "Posting..." : "Post Job"}
                    </Text>
                </Pressable>
            </ScrollView>
        </Animated.View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: windowWidth,
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        zIndex: 1000,
        paddingTop: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: -5 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 10,
    },
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 30,
        marginBottom: 20,
    },
    headerText: {
        fontSize: 22,
        fontWeight: "800",
    },
    inner: {
        paddingHorizontal: 30,
        paddingBottom: 100,
    },
    label: {
        fontSize: 14,
        fontWeight: "600",
        marginBottom: 8,
        marginTop: 20,
    },
    input: {
        borderWidth: 1.5,
        borderRadius: 12,
        padding: 16,
        fontSize: 16,
    },
    textArea: {
        height: 150,
        textAlignVertical: "top",
    },
    btn: {
        marginTop: 40,
        padding: 18,
        borderRadius: 12,
        alignItems: "center",
    }
});

export default AddJobMenu;