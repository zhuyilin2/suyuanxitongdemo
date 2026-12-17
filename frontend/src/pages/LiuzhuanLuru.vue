<template>
  <div class="liuzhuanluru sy-yemian">
    <div class="sy-yemiantoubu">
      <div>
        <h2 class="sy-yemianbiaoti">跨境流转与存证</h2>
        <p class="sy-fubiaoti">登记商品批次 · 提交流转事件并由角色私钥签名上链 · 上传电子单证存证</p>
      </div>
      <span class="liuzhuang-biaoqian">CHAIN OF CUSTODY</span>
    </div>

    <el-alert
      v-if="cuowuTishi"
      :title="cuowuTishi"
      type="error"
      show-icon
      :closable="false"
      class="sy-jianju-shang sy-jianju-xia"
    />

    <el-row :gutter="16" class="sy-jianju-xia">
      <!-- 商品建档 -->
      <el-col :xs="24" :md="12">
        <el-card shadow="hover" class="sy-kapian">
          <template #header>
            <div class="sy-mokuaitoubu">
              <span class="sy-mokuaibiaoti">① 跨境商品建档</span>
              <el-tag size="small" type="info">链下档案</el-tag>
            </div>
          </template>
          <el-form :model="shangpinBiaodan" label-width="96px" size="default">
            <el-form-item label="商品编码">
              <el-input v-model="shangpinBiaodan.shangpinBianma" placeholder="如 MILK-0001" clearable />
            </el-form-item>
            <el-form-item label="商品名称">
              <el-input v-model="shangpinBiaodan.shangpinMingcheng" placeholder="如 澳洲进口成人奶粉" clearable />
            </el-form-item>
            <el-form-item label="溯源码">
              <el-input v-model="shangpinBiaodan.suyuanMa" placeholder="留空自动生成 FTP-年份-序号" clearable />
            </el-form-item>
            <el-form-item label="原产国">
              <el-input v-model="shangpinBiaodan.yuanchandi" placeholder="澳大利亚" clearable />
            </el-form-item>
            <el-form-item label="规格">
              <el-input v-model="shangpinBiaodan.guige" placeholder="标准包装" clearable />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" :loading="jianDangZhong" @click="chuliJianDang">建档</el-button>
              <el-button @click="chongzhiShangpin">重置</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>

      <!-- 流转事件上链 -->
      <el-col :xs="24" :md="12">
        <el-card shadow="hover" class="sy-kapian">
          <template #header>
            <div class="sy-mokuaitoubu">
              <span class="sy-mokuaibiaoti">② 流转事件签名单证上链</span>
              <el-tag size="small" type="success">Ed25519 签名</el-tag>
            </div>
          </template>
          <el-form :model="shijianBiaodan" label-width="96px" size="default">
            <el-form-item label="操作角色">
              <el-select v-model="shijianBiaodan.caozuoJuese" placeholder="请选择角色" style="width: 100%">
                <el-option
                  v-for="juese in jueseXuanxiangLiebiao"
                  :key="juese.juese"
                  :label="juese.mingcheng"
                  :value="juese.juese"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="溯源码">
              <el-input v-model="shijianBiaodan.suyuanMa" placeholder="需先建档的溯源码" clearable />
            </el-form-item>
            <el-form-item label="流转环节">
              <el-select v-model="shijianBiaodan.huanjie" placeholder="请选择环节" style="width: 100%">
                <el-option
                  v-for="huanjie in dangqianYunxuHuanjie"
                  :key="huanjie"
                  :label="huanjieMingchengZidian[huanjie] || huanjie"
                  :value="huanjie"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="操作地点">
              <el-input v-model="shijianBiaodan.didian" placeholder="操作发生地点" clearable />
            </el-form-item>
            <el-form-item label="单证指纹">
              <el-input v-model="shijianBiaodan.danzhengHash" placeholder="可选：上传单证后自动填入 SHA-256" clearable />
            </el-form-item>
            <el-form-item label="备注">
              <el-input v-model="shijianBiaodan.beizhu" placeholder="可选备注" clearable />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" :loading="shangLianZhong" @click="chuliShangLian">签名上链</el-button>
              <el-button @click="chongzhiShijian">重置</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>
    </el-row>

    <!-- 电子单证存证 -->
    <el-card shadow="hover" class="sy-kapian sy-jianju-xia danzheng-kapian">
      <template #header>
        <div class="sy-mokuaitoubu">
          <span class="sy-mokuaibiaoti">③ 电子单证存证</span>
          <span class="kuaishutishi sy-shuzidenkuan">链下存原件 · 提取 SHA-256 指纹供上链</span>
        </div>
      </template>
      <el-upload
        class="danzheng-shangchuan"
        drag
        :auto-upload="true"
        :show-file-list="false"
        :before-upload="chuliDanzhengShangchuan"
      >
        <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
        <div class="el-upload__text">将单证文件拖到此处，或 <em>点击上传</em></div>
        <template #tip>
          <div class="el-upload__tip">单个文件不超过 10MB，上传后自动生成 SHA-256 指纹</div>
        </template>
      </el-upload>

      <div v-if="zuiXinDanzheng" class="zhengshu-jieguo">
        <el-tag type="success" size="small">存证成功</el-tag>
        <span class="sy-dengkuan">{{ zuiXinDanzheng.danzhengMingcheng }}</span>
        <span class="sy-dengkuan hash-wenzi">SHA-256: {{ zuiXinDanzheng.danzhengHash }}</span>
        <el-button link type="primary" size="small" @click="tianruZhiwen">填入上方单证指纹</el-button>
      </div>

      <el-table :data="danzhengLiebiao" border stripe class="sy-biaoge-man danzheng-biaoge" empty-text="暂无存证单证">
        <el-table-column prop="danzhengMingcheng" label="单证名称" min-width="180" />
        <el-table-column prop="danzhengHash" label="SHA-256 指纹" min-width="260">
          <template #default="{ row }">
            <span class="sy-dengkuan" :title="row.danzhengHash">{{ syDuanHaxi(row.danzhengHash, 14, 10) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="wenjianDaxiao" label="大小" width="100">
          <template #default="{ row }">{{ syGeshihuaWenjianDaxiao(row.wenjianDaxiao) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="120" align="center">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="xiazaiDanzheng(row)">下载原件</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';
import { UploadFilled } from '@element-plus/icons-vue';
import { huoquShangpinLiebiao, chuangjianShangpinDangan } from '../api/shangpinApi.js';
import { tijiaoSuyuanShijian } from '../api/suyuanApi.js';
import { huoquDanzhengLiebiao, shangchuanDanzhengWenjian, pinjieXiazaiDizhi } from '../api/danzhengApi.js';
import { jueseXuanxiangLiebiao, huanjieMingchengZidian } from '../peizhi/jueseZidian.js';
import { syDuanHaxi, syGeshihuaWenjianDaxiao } from '../gongju/syGeshihua.js';

const cuowuTishi = ref('');
const jianDangZhong = ref(false);
const shangLianZhong = ref(false);
const zuiXinDanzheng = ref(null);
const danzhengLiebiao = ref([]);

const shangpinBiaodan = reactive({
  shangpinBianma: '',
  shangpinMingcheng: '',
  suyuanMa: '',
  yuanchandi: '澳大利亚',
  guige: '标准包装'
});

const shijianBiaodan = reactive({
  caozuoJuese: 'gongyingshang',
  suyuanMa: '',
  huanjie: '',
  didian: '',
  danzhengHash: '',
  beizhu: ''
});

// 随角色联动可选环节
const dangqianYunxuHuanjie = computed(() => {
  const peizhi = jueseXuanxiangLiebiao.find((x) => x.juese === shijianBiaodan.caozuoJuese);
  return peizhi?.yunxuHuanjie || [];
});

function chongzhiShangpin() {
  Object.assign(shangpinBiaodan, {
    shangpinBianma: '', shangpinMingcheng: '', suyuanMa: '', yuanchandi: '澳大利亚', guige: '标准包装'
  });
}

function chongzhiShijian() {
  Object.assign(shijianBiaodan, {
    caozuoJuese: 'gongyingshang', suyuanMa: '', huanjie: '', didian: '', danzhengHash: '', beizhu: ''
  });
}

async function chuliJianDang() {
  cuowuTishi.value = '';
  if (!shangpinBiaodan.shangpinBianma || !shangpinBiaodan.shangpinMingcheng) {
    ElMessage.warning('商品编码和商品名称为必填项');
    return;
  }
  jianDangZhong.value = true;
  try {
    const jieguo = await chuangjianShangpinDangan({ ...shangpinBiaodan });
    ElMessage.success(`建档成功，溯源码：${jieguo.shuju.suyuanMa}`);
    shijianBiaodan.suyuanMa = jieguo.shuju.suyuanMa;
    chongzhiShangpin();
    await jiazaiShangpin();
  } catch (err) {
    cuowuTishi.value = err.message || '商品建档失败';
  } finally {
    jianDangZhong.value = false;
  }
}

async function chuliShangLian() {
  cuowuTishi.value = '';
  if (!shijianBiaodan.suyuanMa || !shijianBiaodan.huanjie || !shijianBiaodan.didian) {
    ElMessage.warning('溯源码、流转环节、操作地点为必填项');
    return;
  }
  if (!dangqianYunxuHuanjie.value.includes(shijianBiaodan.huanjie)) {
    ElMessage.warning('所选角色无权提交该流转环节，请更换环节');
    return;
  }
  shangLianZhong.value = true;
  try {
    const jieguo = await tijiaoSuyuanShijian({ ...shijianBiaodan });
    ElMessage.success(`上链成功，区块 #${jieguo.qukuai.index}`);
    chongzhiShijian();
  } catch (err) {
    cuowuTishi.value = err.message || '流转事件上链失败';
  } finally {
    shangLianZhong.value = false;
  }
}

async function chuliDanzhengShangchuan(file) {
  try {
    const jieguo = await shangchuanDanzhengWenjian(file);
    zuiXinDanzheng.value = jieguo.shuju;
    ElMessage.success('单证存证成功，已生成 SHA-256 指纹');
    await jiazaiDanzheng();
  } catch (err) {
    ElMessage.error(err.message || '单证上传失败');
  }
  return false;
}

function tianruZhiwen() {
  if (zuiXinDanzheng.value) {
    shijianBiaodan.danzhengHash = zuiXinDanzheng.value.danzhengHash;
    ElMessage.success('已将单证指纹填入流转表单');
  }
}

function xiazaiDanzheng(row) {
  window.open(pinjieXiazaiDizhi(row.danzhengBianhao), '_blank');
}

async function jiazaiShangpin() {
  try {
    await huoquShangpinLiebiao();
  } catch (err) {
    console.log('商品档案加载失败:', err.message);
  }
}

async function jiazaiDanzheng() {
  try {
    const jieguo = await huoquDanzhengLiebiao();
    danzhengLiebiao.value = jieguo.shuju || [];
  } catch (err) {
    console.log('单证列表加载失败:', err.message);
  }
}

onMounted(() => {
  jiazaiDanzheng();
});
</script>

<style scoped>
.liuzhuang-biaoqian {
  padding: 6px 11px;
  border-radius: 999px;
  border: 1px solid rgba(15, 118, 110, 0.2);
  background: linear-gradient(135deg, rgba(229, 243, 241, 0.9), rgba(253, 243, 229, 0.8));
  color: var(--sy-qing);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  white-space: nowrap;
}

.danzheng-kapian::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, var(--sy-qing), var(--sy-jin));
}

.kuaishutishi {
  color: var(--sy-cizi);
  font-size: 12px;
}

.danzheng-shangchuan :deep(.el-upload-dragger) {
  border-radius: 14px;
}

.danzheng-shangchuan :deep(.el-upload__text em) {
  color: var(--sy-qing);
  font-style: normal;
  font-weight: 700;
}

.zhengshu-jieguo {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 14px;
  padding: 11px 13px;
  border-radius: 11px;
  border-left: 3px solid var(--sy-lv);
  background: linear-gradient(135deg, rgba(229, 243, 241, 0.82), rgba(255, 255, 255, 0.55));
  font-size: 13px;
}

.hash-wenzi {
  color: var(--sy-cizi);
  font-size: 12px;
}

.danzheng-biaoge {
  margin-top: 14px;
}
</style>
