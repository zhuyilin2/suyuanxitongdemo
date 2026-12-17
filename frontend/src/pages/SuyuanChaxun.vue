<template>
  <div class="suyanchaxun sy-yemian">
    <div class="sy-yemiantoubu">
      <div>
        <h2 class="sy-yemianbiaoti">扫码溯源与验真</h2>
        <p class="sy-fubiaoti">输入溯源码聚合全链流转时间轴 · 逐条验证 Ed25519 签名 · 比对单证指纹验真</p>
      </div>
      <span class="yanzhen-biaoqian">ONE CODE · FULL TRACE</span>
    </div>

    <!-- 查询栏 -->
    <el-card shadow="hover" class="sy-kapian chaxun-kapian sy-jianju-xia">
      <el-form :inline="true" @submit.prevent>
        <el-form-item label="溯源码">
          <el-input
            v-model="suyuanMa"
            placeholder="如 FTP-2026-0001"
            clearable
            style="width: 260px"
            @keyup.enter="chuliChaxun"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :loading="chaXunZhong" @click="chuliChaxun">查询溯源</el-button>
          <el-button @click="chongzhi">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-alert
      v-if="cuowuTishi"
      :title="cuowuTishi"
      type="error"
      show-icon
      :closable="false"
      class="sy-jianju-xia"
    />

    <template v-if="jieguo">
      <!-- 商品信息 + 统计 -->
      <el-row :gutter="16" class="sy-jianju-xia">
        <el-col :xs="24" :md="8">
          <el-card shadow="hover" class="sy-kapian shangpin-kapian">
            <template #header><span class="sy-mokuaibiaoti">商品档案</span></template>
            <div class="shangpin-xinxi">
              <div><span class="biaoqian">溯源码</span><span class="sy-dengkuan zhi">{{ jieguo.shangpinXinxi.suyuanMa }}</span></div>
              <div><span class="biaoqian">商品名称</span><span class="zhi">{{ jieguo.shangpinXinxi.shangpinMingcheng }}</span></div>
              <div><span class="biaoqian">商品编码</span><span class="zhi">{{ jieguo.shangpinXinxi.shangpinBianma }}</span></div>
              <div><span class="biaoqian">原产国</span><span class="zhi">{{ jieguo.shangpinXinxi.yuanchandi }}</span></div>
              <div><span class="biaoqian">规格</span><span class="zhi">{{ jieguo.shangpinXinxi.guige }}</span></div>
              <div><span class="biaoqian">批次号</span><span class="zhi">{{ jieguo.shangpinXinxi.piciHao }}</span></div>
            </div>
          </el-card>
        </el-col>
        <el-col :xs="24" :md="16">
          <el-card shadow="hover" class="sy-kapian">
            <template #header><span class="sy-mokuaibiaoti">链上验真概览</span></template>
            <el-row :gutter="12">
              <el-col :span="8">
                <div class="tongji-xiang">
                  <div class="tongji-shu">{{ jieguo.tongji.zongJiluShu }}</div>
                  <div class="tongji-biaoqian">流转记录</div>
                </div>
              </el-col>
              <el-col :span="8">
                <div class="tongji-xiang">
                  <div class="tongji-shu">{{ jieguo.tongji.yiQianmingShu }}</div>
                  <div class="tongji-biaoqian">签名有效</div>
                </div>
              </el-col>
              <el-col :span="8">
                <div class="tongji-xiang">
                  <div class="tongji-shu">{{ jieguo.tongji.danzhengShu }}</div>
                  <div class="tongji-biaoqian">单证存证</div>
                </div>
              </el-col>
            </el-row>
            <el-alert
              :title="lianZhuangtaiWenben"
              :type="jieguo.lianZhuangtai.lianYouxiao ? 'success' : 'warning'"
              show-icon
              :closable="false"
              class="sy-jianju-shang"
            />
          </el-card>
        </el-col>
      </el-row>

      <!-- 流转时间轴 -->
      <el-card shadow="hover" class="sy-kapian">
        <template #header><span class="sy-mokuaibiaoti">跨境流转时间轴</span></template>
        <el-timeline>
          <el-timeline-item
            v-for="(xiang, idx) in jieguo.shijianzhou"
            :key="xiang.qukuaiSuoyin"
            :timestamp="syGeshihuaShijian(xiang.shijianchuo)"
            :color="xiang.qianmingYouxiao ? '#16a34a' : '#d97706'"
            placement="top"
          >
            <div class="shijian-kapian">
              <div class="shijian-tou">
                <strong>{{ xiang.huanjieMingcheng || xiang.huanjie }}</strong>
                <el-tag size="small" type="info">区块 #{{ xiang.qukuaiSuoyin }}</el-tag>
                <el-tag v-if="xiang.qianmingYouxiao" size="small" type="success">签名有效</el-tag>
                <el-tag v-else-if="xiang.youQianming" size="small" type="danger">签名无效</el-tag>
                <el-tag v-else size="small" type="warning">历史无签名</el-tag>
              </div>
              <div class="shijian-hang"><span class="biaoqian">操作角色</span><span class="zhi">{{ xiang.jueseMingcheng || xiang.caozuoJuese }}</span></div>
              <div class="shijian-hang"><span class="biaoqian">操作地点</span><span class="zhi">{{ xiang.didian }}</span></div>
              <div v-if="xiang.danzhengHash" class="shijian-hang">
                <span class="biaoqian">单证指纹</span>
                <span class="sy-dengkuan zhi">{{ syDuanHaxi(xiang.danzhengHash, 14, 10) }}</span>
              </div>
              <div v-if="xiang.beizhu" class="shijian-hang"><span class="biaoqian">备注</span><span class="zhi">{{ xiang.beizhu }}</span></div>
              <div class="shijian-hang"><span class="biaoqian">区块哈希</span><span class="sy-dengkuan zhi">{{ syDuanHaxi(xiang.qukuaiHash) }}</span></div>
              <div class="shijian-hang"><span class="biaoqian">签名说明</span><span class="zhi">{{ xiang.qianmingShuoming }}</span></div>
            </div>
          </el-timeline-item>
        </el-timeline>
      </el-card>

      <!-- 单证验真 -->
      <el-card shadow="hover" class="sy-kapian sy-jianju-shang">
        <template #header><span class="sy-mokuaibiaoti">单证原件验真</span></template>
        <el-upload
          class="danzheng-shangchuan"
          drag
          :auto-upload="true"
          :show-file-list="false"
          :before-upload="chuliHeYan"
        >
          <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
          <div class="el-upload__text">上传待验真的单证原件，或 <em>点击选择</em></div>
          <template #tip>
            <div class="el-upload__tip">将重新计算 SHA-256 并与链上存证指纹比对，不保存待检文件</div>
          </template>
        </el-upload>
        <el-alert
          v-if="heYanJieguo"
          :title="heYanJieguo.xiaoxi"
          :type="heYanJieguo.heyanTongguo ? 'success' : 'error'"
          show-icon
          :closable="false"
          class="sy-jianju-shang"
        />
      </el-card>
    </template>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue';
import { ElMessage } from 'element-plus';
import { UploadFilled } from '@element-plus/icons-vue';
import { chaxunSuyuanShijianzhou } from '../api/suyuanApi.js';
import { heyanDanzhengWenjian } from '../api/danzhengApi.js';
import { syDuanHaxi, syGeshihuaShijian } from '../gongju/syGeshihua.js';

const suyuanMa = ref('');
const chaXunZhong = ref(false);
const cuowuTishi = ref('');
const jieguo = ref(null);
const heYanJieguo = ref(null);

const lianZhuangtaiWenben = computed(() => {
  if (!jieguo.value) return '';
  const zt = jieguo.value.lianZhuangtai;
  return zt.lianYouxiao
    ? `数据源：${zt.laiyuanMingcheng} · 整链校验通过 · 共 ${zt.zongQukuaiShu} 块`
    : `数据源：${zt.laiyuanMingcheng} · 账本校验异常：${zt.jiaoyanYuanyin}`;
});

async function chuliChaxun() {
  cuowuTishi.value = '';
  jieguo.value = null;
  heYanJieguo.value = null;
  if (!suyuanMa.value.trim()) {
    ElMessage.warning('请输入溯源码');
    return;
  }
  chaXunZhong.value = true;
  try {
    jieguo.value = await chaxunSuyuanShijianzhou(suyuanMa.value.trim());
  } catch (err) {
    cuowuTishi.value = err.message || '查询失败，请确认溯源码是否正确';
  } finally {
    chaXunZhong.value = false;
  }
}

function chongzhi() {
  suyuanMa.value = '';
  jieguo.value = null;
  heYanJieguo.value = null;
  cuowuTishi.value = '';
}

async function chuliHeYan(file) {
  try {
    heYanJieguo.value = await heyanDanzhengWenjian(file, suyuanMa.value.trim());
  } catch (err) {
    ElMessage.error(err.message || '单证验真失败');
  }
  return false;
}
</script>

<style scoped>
.yanzhen-biaoqian {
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

.chaxun-kapian::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, var(--sy-qing), var(--sy-jin));
}

.shangpin-kapian::before {
  content: '';
  position: absolute;
  inset: 0 auto 0 0;
  width: 3px;
  background: linear-gradient(180deg, var(--sy-qing), var(--sy-jin));
}

.shangpin-xinxi > div,
.shijian-hang {
  display: flex;
  align-items: baseline;
  gap: 10px;
  padding: 5px 0;
  font-size: 13px;
}

.biaoqian {
  color: var(--sy-cizi);
  min-width: 72px;
  flex-shrink: 0;
}

.zhi {
  color: var(--sy-zhuzi);
  word-break: break-all;
}

.tongji-xiang {
  position: relative;
  text-align: center;
  padding: 14px 12px;
  border-radius: 12px;
  border: 1px solid rgba(15, 118, 110, 0.1);
  background: linear-gradient(145deg, rgba(229, 243, 241, 0.92), rgba(248, 250, 249, 0.88));
}

.tongji-xiang::after {
  content: '';
  position: absolute;
  top: 9px;
  right: 10px;
  width: 6px;
  height: 6px;
  border-radius: 2px;
  background: rgba(217, 119, 6, 0.6);
}

.tongji-shu {
  font-size: 27px;
  font-weight: 800;
  color: var(--sy-qing);
}

.tongji-biaoqian {
  margin-top: 3px;
  font-size: 12px;
  color: var(--sy-cizi);
}

.shijian-kapian {
  padding: 13px 16px;
  border-radius: 12px;
  background: linear-gradient(135deg, rgba(229, 243, 241, 0.72), rgba(255, 255, 255, 0.62));
  border-left: 3px solid rgba(15, 118, 110, 0.55);
}

.shijian-tou {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 8px;
  font-size: 14px;
}

.shijian-tou strong {
  color: var(--sy-qing);
}

.danzheng-shangchuan :deep(.el-upload-dragger) {
  border-radius: 14px;
}

.danzheng-shangchuan :deep(.el-upload__text em) {
  color: var(--sy-qing);
  font-style: normal;
  font-weight: 700;
}
</style>
