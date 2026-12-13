import { create, createFileRegistry } from "@bufbuild/protobuf";
import type { GenService } from "@bufbuild/protobuf/codegenv2";
import {
  FileDescriptorProtoSchema,
  StringValueSchema,
  file_google_protobuf_wrappers,
} from "@bufbuild/protobuf/wkt";

// A small service built at runtime, so the tests need no generated code:
// rpc Say(StringValue) returns (StringValue);
// rpc Stream(StringValue) returns (stream StringValue);
const file = create(FileDescriptorProtoSchema, {
  name: "test.proto",
  package: "test",
  syntax: "proto3",
  dependency: ["google/protobuf/wrappers.proto"],
  service: [
    {
      name: "TestService",
      method: [
        {
          name: "Say",
          inputType: ".google.protobuf.StringValue",
          outputType: ".google.protobuf.StringValue",
        },
        {
          name: "Stream",
          inputType: ".google.protobuf.StringValue",
          outputType: ".google.protobuf.StringValue",
          serverStreaming: true,
        },
      ],
    },
  ],
});

const registry = createFileRegistry(file, (name) =>
  name === "google/protobuf/wrappers.proto"
    ? file_google_protobuf_wrappers
    : undefined,
);

type StringMethod<K extends "unary" | "server_streaming"> = {
  methodKind: K;
  input: typeof StringValueSchema;
  output: typeof StringValueSchema;
};

export const TestService = registry.getService(
  "test.TestService",
) as unknown as GenService<{
  say: StringMethod<"unary">;
  stream: StringMethod<"server_streaming">;
}>;
