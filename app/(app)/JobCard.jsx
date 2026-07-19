

import { View, Text, StyleSheet, Dimensions } from "react-native"
import { useEffect } from "react";

import Animated, { useSharedValue, useAnimatedStyle,
    withTiming, cancelAnimation
 } from "react-native-reanimated";



const JobCard = (props) => {

    const opacity = useSharedValue(0);
    const translateX = useSharedValue(-30);

    useEffect(() => {

        if (!props.title || !props.description) return;

        cancelAnimation(opacity);
        cancelAnimation(translateX);

        opacity.value = withTiming(1, { duration: 500 });

        translateX.value = withTiming(0, { duration: 700 });
    }, [props.error]);

    const animatedStyle = useAnimatedStyle(() => {
        return {
            opacity: opacity.value,
            transform: [{ translateX: translateX.value }],
        };
    });


    return (
        <Animated.View style={[styles.container, animatedStyle]}>
            <View>
                <Text>{props.title}</Text>
            </View>
            <View>
                <Text>{props.description} </Text>
            </View>
        </Animated.View>
    )
}

const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;



const styles = StyleSheet.create({
    container: {
        height: windowHeight*0.25,
        width: windowWidth*0.9,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#d62a2a",
        borderColor: "#000000",
        borderStyle: "solid",
        borderWidth: 1,
        flexDirection: "column",
        borderRadius: 20,
        margin: 10,
        padding: 10
    },
    text: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#ffffff",
        textAlign: "center", 
        width: "100%"        
    }
});


export default JobCard