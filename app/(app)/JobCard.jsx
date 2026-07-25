

import { View, Text, StyleSheet, Dimensions, Pressable, Image } from "react-native"
import { useEffect } from "react";
import x from "../../assets/icons/xred.png"
import edit from "../../assets/icons/edit.png"

import Animated, { useSharedValue, useAnimatedStyle,
    withTiming, cancelAnimation, withDelay
 } from "react-native-reanimated";



const JobCard = (props) => {

    const opacity = useSharedValue(0);
    const translateX = useSharedValue(-30);

    useEffect(() => {

        if (!props.title || !props.description) return;

        cancelAnimation(opacity);
        cancelAnimation(translateX);

        opacity.value = withDelay(props.index*200, withTiming(1, { duration: 500 }));

        translateX.value = withDelay(props.index*200, withTiming(0, { duration: 700 }));
    }, []);

    const animatedStyle = useAnimatedStyle(() => {
        return {
            opacity: opacity.value,
            transform: [{ translateX: translateX.value }],
        };
    });


    return (
        <Animated.View style={[styles.container, animatedStyle]}>
            <View style={[styles.view, {justifyContent: "center", height: "35%"}]}>
                <Text style={[styles.defaultText, styles.title]}>{props.title}</Text>
            </View>
            <View style={[styles.view, {height: "50%"}]}>
                <Text style={[styles.defaultText, styles.desc]}>{props.description.slice(0, 100) + (props.description.length > 100 ? "..." : "")} </Text>
            </View>
            <View style={[styles.view, {height: "15%", alignItems: "flex-end", justifyContent: "flex-end", flexDirection: "row"}]}>
                <Pressable style={{height: "100%", aspectRatio: 1}}>
                    <Image source={edit} style={{height: "100%", width: "100%"}}/>
                </Pressable>
                <Pressable style={{height: "100%", aspectRatio: 1}}>
                    <Image source={x} style={{height: "100%", width: "100%"}}/>
                </Pressable>
            </View>
        </Animated.View>
    )
}

const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;



const styles = StyleSheet.create({
    defaultText: {
        fontFamily: "Satoshi-Variable",
        fontSize: 17,
        color: "#000000"
    },
    container: {
        height: windowHeight*0.20,
        width: windowWidth*0.9,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#ffffff",
        borderColor: "#000000",
        borderStyle: "solid",
        borderWidth: 1,
        flexDirection: "column",
        borderRadius: 7,
        margin: 10,
        padding: 10
    },
    view: {
        width: "100%"
    },
    title: {
        fontSize: 30,
        fontWeight: "bold",
        color: "#000000",
        textAlign: "left", 
        width: "100%" ,
        padding: 5,
        borderBottomColor: "#000000",
        borderBottomWidth: 1       
    },
    desc: {
        fontSize: 15,
        fontWeight: "normal",
        color: "#000000",
        width: "100%",
        padding: 5
    }
});


export default JobCard