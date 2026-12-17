<template>
    <hello-world> @clicked = "handleClickBTN"</hello-world>
</template>

<script setup lang="ts">
import HelloWorld from './HelloWorld.vue';

export default {
    name : 'Home',

    component: {
       'Hello World',
    },

    methods: {
        handleClickBTN
    }
}
</script>

