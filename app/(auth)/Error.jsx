

import { View, Text, StyleSheet } from "react-native"
import { useEffect } from "react";

import Animated, { useSharedValue, useAnimatedStyle,
    withTiming, withDelay, withSequence
 } from "react-native-reanimated";



const Error = (props) => {

    const opacity = useSharedValue(0);
    const translateY = useSharedValue(-50);

    useEffect(() => {
    opacity.value = withSequence(
      withTiming(1, { duration: 500 }), 
      withDelay(1000, withTiming(0, { duration: 500 })) 
    );

    translateY.value = withSequence(
      withTiming(20, { duration: 500 }), 
      withDelay(1000, withTiming(-50, { duration: 500 })) 
    );
  });

    const animatedStyle = useAnimatedStyle(() => {
        return {
            opacity: opacity.value,
            transform: [{ translateY: translateY.value }],
        };
    });


    return (
        <Animated.View style={[styles.container, animatedStyle]}>
            <Text style={styles.text}>{props.error}</Text>
        </Animated.View>
    )
}



const styles = StyleSheet.create({
    container: {
        position: "absolute",
        top: 0,
        alignSelf: "center",
        width: "60%",
        height: 50,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#d62a2a",
        borderColor: "#000000",
        borderStyle: "solid",
        borderWidth: 1
    },
    text: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#ffffff",
        textAnchor: "middle",
        strokeWidth: 2,
        stroke: "#000000"
    }
});


export default Error