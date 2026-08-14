"use client";

import React from "react";
import BaseModal, { BaseModalProps } from "./BaseModal";

export interface ModalProps extends BaseModalProps {}

export default function Modal(props: ModalProps) {
  return <BaseModal {...props} />;
}
