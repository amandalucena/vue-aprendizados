<template>
  <v-container>
    <v-row class="text-center">
      <v-col cols="12">
        <v-btn color="success" @click="handleClick">Clicar</v-btn>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
export default {
  name: 'HelloWorld',

  data: () => ({}),

  methods: {
    handleClick() {
      this.$emit('clicked')
    },
  },
}
</script>
