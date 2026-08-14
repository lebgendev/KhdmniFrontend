import { Dimensions, View, Text, StyleSheet, TextInput, ScrollView, Pressable, Image } from "react-native";
import { useEffect, useState } from "react";
import * as SecureStore from "expo-secure-store";
import x from "../../assets/icons/x.png"; 
import Animated, { useSharedValue, useAnimatedStyle, withTiming, runOnJS } from "react-native-reanimated";
import { BASE_URL } from "../../src/config/BASE_URL";
import { useGlobalContext } from "../GlobalContext";

const { width: windowWidth, height: windowHeight } = Dimensions.get('window');

const AddPostMenu = ({ cancel, setErrorMessage, setPosts }) => {
    const { theme } = useGlobalContext();
    const isDark = theme === "dark";
    const height = useSharedValue(0);
    const [title, setTitle] = useState("");
    const [desc, setDesc] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        height.value = withTiming(windowHeight * 0.9, { duration: 400 });
    }, []);

    const leave = () => {
        height.value = withTiming(0, { duration: 400 }, (finished) => {
            if (finished) runOnJS(cancel)();
        });
    };

    const submitPost = async () => {
        if (!title.trim() || !desc.trim()) {
            setErrorMessage({ message: "Fill all fields!" });
            return;
        }

        setLoading(true);

        try {
            const accessToken = await SecureStore.getItemAsync("user_access_token");
            if (accessToken) {
                const res = await fetch(`${BASE_URL}/addPost`, {
                    method: "POST",
                    headers: {
                        'Authorization': `Bearer ${accessToken}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ title, description: desc })
                });
                if (res.ok) {
                    const newPost = await res.json();
                    setPosts(prev => [newPost, ...prev]);
                    setLoading(false);
                    leave();
                    return;
                }
            }

            console.log("oooog");

            const refreshToken = await SecureStore.getItemAsync("user_refresh_token");
            if (refreshToken) {
                const res = await fetch(`${BASE_URL}/addPost`, {
                    method: "POST",
                    headers: {
                        'Authorization': `Bearer ${refreshToken}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ title, description: desc })
                });
                if (res.ok) {
                    const newPost = await res.json();
                    setPosts(prev => [newPost, ...prev]);
                    setLoading(false);
                    leave();
                    return;
                } else {
                    const r = await res.text();
                    setErrorMessage({ message: r });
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
            setErrorMessage({ message: "Error posting content" });
        }
    };

    return (
        <Animated.View style={[styles.container, { height: height, backgroundColor: isDark ? "#121212" : "#FFF" }]}>
            <View style={styles.header}>
                <Text style={{ fontSize: 20, fontWeight: 'bold', color: isDark ? "#FFF" : "#000" }}>New Post</Text>
                <Pressable onPress={leave}><Image source={x} style={{width: 20, height: 20}} /></Pressable>
            </View>
            <ScrollView contentContainerStyle={styles.inner}>
                <TextInput value={title} onChangeText={setTitle} placeholder="Title" placeholderTextColor="#888" style={[styles.input, { color: isDark ? "#FFF" : "#000" }]} />
                <TextInput value={desc} onChangeText={setDesc} placeholder="What's on your mind?" placeholderTextColor="#888" multiline style={[styles.input, styles.textArea, { color: isDark ? "#FFF" : "#000" }]} />
                <Pressable onPress={submitPost} style={styles.btn}>
                    <Text style={{ color: "#FFF", fontWeight: 'bold' }}>{loading ? "Posting..." : "Submit"}</Text>
                </Pressable>
            </ScrollView>
        </Animated.View>
    );
};

const styles = StyleSheet.create({
    container: { position: 'absolute', bottom: 0, width: windowWidth, borderTopLeftRadius: 20, borderTopRightRadius: 20, zIndex: 1000 },
    header: { flexDirection: 'row', justifyContent: 'space-between', padding: 20 },
    inner: { padding: 20 },
    input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, marginBottom: 15 },
    textArea: { height: 150, textAlignVertical: 'top' },
    btn: { backgroundColor: '#000', padding: 15, borderRadius: 8, alignItems: 'center' }
});

export default AddPostMenu;