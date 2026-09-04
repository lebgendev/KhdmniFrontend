import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { View, Dimensions, Text, StyleSheet, ScrollView, Image, Pressable } from "react-native";
import { Link, useRouter } from "expo-router";
import arrow from "../../../assets/icons/arrowRight.png";
import arrowLeft from "../../../assets/icons/arrowLeft.png";
import { useGlobalContext } from "../../GlobalContext"; // Adjust path if needed

const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;

const EditProfile = () => {
    const router = useRouter();
    const { theme } = useGlobalContext();
    const isDark = theme === "dark";

    const editItems = [
        { title: "Change Username", subtitle: "Update your unique handle", href: "./UsernameChange" },
        { title: "Edit Bio", subtitle: "Tell others a bit about yourself", href: "./BioChange" },
        { title: "Change Profile Picture", subtitle: "Upload a new avatar image", href: "./PfpChange" },
        { title: "Change Resume", subtitle: "Upload a new resume file", href: "./ResumeChange"}
    ];

    return(
        <SafeAreaProvider>
            <SafeAreaView style={[styles.container, { backgroundColor: isDark ? "#121212" : "#F4F2EE" }]}>
                <ScrollView style={[styles.container, { backgroundColor: isDark ? "#121212" : "#F4F2EE" }]} contentContainerStyle={styles.inner} showsVerticalScrollIndicator={false}>
                    
                    <Pressable onPress={() => {
                        if(router.canGoBack()) router.back();
                    }} style={styles.backButton}>
                        <Image source={arrowLeft} style={[styles.backIcon, { tintColor: isDark ? "#FFFFFF" : "#111111" }]} />
                    </Pressable>

                    <View style={[styles.headerCard, { backgroundColor: isDark ? "#1F1F1F" : "#FFFFFF", borderColor: isDark ? "#2C2C2C" : "#E0E0E0" }]}>
                        <Text style={[styles.defaultText, { fontSize: 26, fontWeight: "800", color: isDark ? "#FFFFFF" : "#111111", letterSpacing: -0.5 }]}>Edit Profile</Text>
                        <Text style={[styles.defaultText, { fontSize: 13, color: isDark ? "#888888" : "#666666", marginTop: 4 }]}>Update your personal details</Text>
                    </View>

                    <View style={styles.columnContainer}>
                        {editItems.map((item, index) => (
                            <Link key={index} href={item.href} asChild>
                                <Pressable style={({ pressed }) => [
                                    styles.rowOptionCard, 
                                    { 
                                        backgroundColor: isDark ? "#1F1F1F" : "#FFFFFF", 
                                        borderColor: isDark ? "#2C2C2C" : "#E0E0E0",
                                        opacity: pressed ? 0.75 : 1 
                                    }
                                ]}>
                                    <View style={[styles.textRowContainer, { backgroundColor: isDark ? "#262626" : "#F8F7F4", borderColor: isDark ? "#333333" : "#EFECE6" }]}>
                                        <View style={styles.textColumn}>
                                            <Text style={[styles.defaultText, { fontSize: 16, fontWeight: "700", color: isDark ? "#FFFFFF" : "#111111" }]}>
                                                {item.title}
                                            </Text>
                                            <Text style={[styles.defaultText, { fontSize: 12, color: isDark ? "#888888" : "#666666", marginTop: 3 }]}>
                                                {item.subtitle}
                                            </Text>
                                        </View>
                                        <View style={[styles.arrowContainer, { backgroundColor: isDark ? "#333333" : "#ECE8E1" }]}>
                                            <Image style={[styles.img, { tintColor: isDark ? "#CCCCCC" : "#444444" }]} source={arrow}/>
                                        </View>
                                    </View>
                                </Pressable>
                            </Link>
                        ))}
                    </View>

                </ScrollView>
            </SafeAreaView>
        </SafeAreaProvider>
    );
};

const styles = StyleSheet.create({
    defaultText: {
        fontFamily: "Satoshi-Variable",
    },
    container: {
        flex: 1
    },
    inner: {
        paddingBottom: 60,
        alignItems: "center",
        paddingTop: 70,
    },
    backButton: {
        position: "absolute", 
        top: 16, 
        left: 16, 
        padding: 10,
        zIndex: 10,
    },
    backIcon: {
        height: 24, 
        width: 24,
        resizeMode: "contain"
    },
    headerCard: {
        width: windowWidth * 0.88,
        borderRadius: 20,
        borderWidth: 1,
        padding: 24,
        marginBottom: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 3,
    },
    columnContainer: {
        width: windowWidth * 0.88,
        flexDirection: "column",
        gap: 12,
    },
    rowOptionCard: {
        width: "100%",
        borderRadius: 20,
        borderWidth: 1,
        padding: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    textRowContainer: {
        width: "100%",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        borderRadius: 14,
        borderWidth: 1,
        paddingVertical: 16,
        paddingHorizontal: 16,
    },
    textColumn: {
        flexDirection: "column",
        flex: 1,
        paddingRight: 16,
    },
    arrowContainer: {
        width: 34,
        height: 34,
        borderRadius: 17,
        justifyContent: "center",
        alignItems: "center",
    },
    img: {
        height: 14,
        width: 14,
        resizeMode: "contain"
    }
});

export default EditProfile;