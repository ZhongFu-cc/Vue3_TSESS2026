<template>
  <el-drawer v-model="visible" title="會員資料" size="50%">
    <el-form v-if="member" label-position="left">
      <el-form-item label="會員姓名">
        <el-text>{{ getDisplayName(member) }}</el-text>
      </el-form-item>
      <el-form-item label="會員類別">
        <el-text>{{ memberEnums[member.category] }}</el-text>
      </el-form-item>
      <el-form-item label="身分證號">
        <el-text>{{ member.idCard }}</el-text>
      </el-form-item>
      <el-form-item label="所屬單位">
        <el-text>{{ member.affiliation }}</el-text>
      </el-form-item>
      <el-form-item label="會員職稱">
        <el-text>{{ member.jobTitle }}</el-text>
      </el-form-item>
      <el-form-item label="會員電話">
        <el-text>{{ member.phone }}</el-text>
      </el-form-item>
      <el-form-item label="會員信箱">
        <el-text>{{ member.email }}</el-text>
      </el-form-item>
      <el-form-item label="飲食偏好">
        <el-text>{{ member.food }}</el-text>
      </el-form-item>
      <el-form-item label="備註">
        <ul v-if="remarkList.length" class="remark-list">
          <li v-for="(item, index) in remarkList" :key="index">{{ item }}</li>
        </ul>
      </el-form-item>
    </el-form>
  </el-drawer>
</template>

<script lang="ts" setup>
import { computed } from "vue";
import type { Member } from "@/api/member/type";
import { memberEnums } from "@/enums/MemberEnum";
import { getDisplayName, splitRemark } from "@/utils/member";

const props = defineProps<{
  modelValue: boolean;
  member?: Member;
}>();

const emit = defineEmits<{
  (e: "update:modelValue", value: boolean): void;
}>();

const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit("update:modelValue", value),
});

const remarkList = computed(() => splitRemark(props.member?.remark));
</script>

<style lang="scss" scoped>
.remark-list {
  margin: 0;
  padding-left: 20px;
  list-style: disc;

  li {
    list-style: inherit;
  }
}
</style>
