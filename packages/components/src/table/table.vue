<script setup lang="ts">
import { useNamespace } from '@ace-comic/hooks'
import type { AcTableProps } from './table.types'

defineOptions({
  name: 'AcTable',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<AcTableProps>(), {
  striped: true,
})
const ns = useNamespace('table')
</script>

<template>
  <div class="ac-table-wrap" v-bind="props.pt?.root">
    <table :class="[ns.b(), ns.is('striped', props.striped)]" v-bind="props.pt?.table">
      <caption v-if="props.caption" :class="ns.e('caption')">{{ props.caption }}</caption>
      <thead>
        <tr>
          <th
            v-for="col in props.columns"
            :key="col.key"
            scope="col"
            :class="ns.e('th')"
            :style="col.align ? { textAlign: col.align } : undefined"
            v-bind="props.pt?.th"
          >
            {{ col.label }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(row, rowIdx) in props.rows" :key="rowIdx">
          <td
            v-for="col in props.columns"
            :key="col.key"
            :class="ns.e('td')"
            :style="col.align ? { textAlign: col.align } : undefined"
            v-bind="props.pt?.td"
          >
            {{ row[col.key] ?? '—' }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
