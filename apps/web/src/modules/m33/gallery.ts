import { illustration } from "./art";
import train from "./covers/train.webp?inline";
import desk from "./covers/desk.webp?inline";
import field from "./covers/field.webp?inline";
import snow from "./covers/snow.webp?inline";
import beacon from "./covers/beacon.webp?inline";
import kite from "./covers/kite.webp?inline";
import stars from "./covers/stars.webp?inline";
import rain from "./covers/rain.webp?inline";

// id 写入密文，不能按展示顺序重排。全图库一起加载，避免请求泄露个人选择。
export const pictures = [
  { name: "晨光", alt: "晨光山湖", src: illustration(0) },
  { name: "月夜", alt: "月夜山湖", src: illustration(1) },
  { name: "开往夏天", alt: "沿海列车驶过盛夏的花丛", src: train },
  { name: "窗前灯火", alt: "灯下的信封和窗外的城市", src: desk },
  { name: "风吹麦浪", alt: "麦田边停着一辆自行车", src: field },
  { name: "初雪归家", alt: "雪中亮着暖灯的家和红邮筒", src: snow },
  { name: "海边来信", alt: "海边灯塔与月牙", src: beacon },
  { name: "纸鸢春日", alt: "桃花和石桥上空的红风筝", src: kite },
  { name: "山野星河", alt: "帐篷上方的流星与银河", src: stars },
  { name: "雨后小巷", alt: "雨后的书店与一把黄伞", src: rain },
];
export const displayOrder = [2, 3, 4, 5, 6, 7, 8, 9, 0, 1];
