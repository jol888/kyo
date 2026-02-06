// Vocaloid YAML Schema Definition
// This defines the structure and validation for vocaloid.yaml files

const vocaloidSchema = {
  // Required fields
  required: ['name', 'source', 'gender', 'summary', 'languages', 'contact', 'license'],
  
  // Field definitions with validation rules
  fields: {
    name: {
      type: 'string',
      minLength: 1,
      maxLength: 100,
      description: '虚拟歌手名称'
    },
    
    source: {
      type: 'string',
      minLength: 1,
      maxLength: 100,
      description: '声源名称'
    },
    
    gender: {
      type: 'string',
      enum: ['male', 'female', 'other', 'unknown'],
      description: '性别'
    },
    
    summary: {
      type: 'string',
      minLength: 10,
      maxLength: 500,
      description: '简短概述'
    },
    
    description: {
      type: 'string',
      maxLength: 5000,
      description: '详细描述（可选）'
    },
    
    languages: {
      type: 'array',
      items: {
        type: 'string',
        pattern: '^[a-z]{2}(-[A-Z]{2})?$'
      },
      minItems: 1,
      description: '支持的语言代码数组'
    },
    
    contact: {
      type: 'object',
      required: ['email'],
      properties: {
        email: {
          type: 'string',
          format: 'email',
          description: '联系邮箱'
        },
        discord: {
          type: 'string',
          pattern: '^[^#]{2,32}#\\d{4}$',
          description: 'Discord用户名（格式：username#1234）'
        },
        twitter: {
          type: 'string',
          pattern: '^@[A-Za-z0-9_]{1,15}$',
          description: 'Twitter/X用户名'
        },
        github: {
          type: 'string',
          description: 'GitHub用户名'
        },
        website: {
          type: 'string',
          format: 'uri',
          description: '个人网站'
        }
      }
    },
    
    vocab_type: {
      type: 'string',
      enum: ['歌唱', '语音合成', '歌唱+语音合成', '其他'],
      default: '歌唱',
      description: '声库类型'
    },
    
    style: {
      type: 'array',
      items: {
        type: 'string',
        enum: ['古风', '流行', '电子', '摇滚', '民谣', '爵士', '古典', '动漫', '游戏', '其他']
      },
      description: '风格标签'
    },
    
    tags: {
      type: 'array',
      items: { type: 'string' },
      description: '自定义标签'
    },
    
    version: {
      type: 'string',
      pattern: '^\\d+\\.\\d+\\.\\d+(-[a-zA-Z0-9.]+)?$',
      description: '版本号（语义化版本）'
    },
    
    release_date: {
      type: 'string',
      format: 'date',
      description: '发布日期（YYYY-MM-DD）'
    },
    
    creator: {
      type: 'string',
      maxLength: 100,
      description: '创作者名称（可覆盖GitHub账户名）'
    },
    
    contributors: {
      type: 'array',
      items: { type: 'string' },
      description: '贡献者列表'
    },
    
    technical_details: {
      type: 'object',
      properties: {
        sample_rate: {
          type: 'integer',
          minimum: 16000,
          maximum: 48000,
          description: '采样率（Hz）'
        },
        bit_depth: {
          type: 'integer',
          enum: [16, 24, 32],
          description: '位深度'
        },
        format: {
          type: 'string',
          enum: ['pth', 'onnx', 'pt', 'ckpt', 'safetensors', '其他'],
          description: '模型格式'
        },
        framework: {
          type: 'string',
          enum: ['PyTorch', 'TensorFlow', 'ONNX', '其他'],
          description: '框架'
        },
        parameters: {
          type: 'integer',
          minimum: 0,
          description: '参数量'
        },
        training_data: {
          type: 'string',
          description: '训练数据描述'
        }
      }
    },
    
    license: {
      type: 'object',
      required: ['type', 'terms'],
      properties: {
        type: {
          type: 'string',
          enum: [
            'CC-BY-4.0',
            'CC-BY-SA-4.0',
            'CC-BY-NC-4.0',
            'CC-BY-NC-SA-4.0',
            'CC-BY-ND-4.0',
            'CC-BY-NC-ND-4.0',
            'MIT',
            'Apache-2.0',
            'GPL-3.0',
            'AGPL-3.0',
            'BSD-3-Clause',
            'BSD-2-Clause',
            'MPL-2.0',
            'EPL-2.0',
            '自定义'
          ],
          description: '许可证类型'
        },
        terms: {
          type: 'string',
          maxLength: 2000,
          description: '使用和分享规约文本'
        },
        commercial_allowed: {
          type: 'boolean',
          default: false,
          description: '是否允许商业使用'
        },
        attribution_required: {
          type: 'boolean',
          default: true,
          description: '是否需要署名'
        },
        share_alike: {
          type: 'boolean',
          default: false,
          description: '是否要求相同方式共享'
        },
        modifications_allowed: {
          type: 'boolean',
          default: true,
          description: '是否允许修改'
        }
      }
    },
    
    requirements: {
      type: 'object',
      properties: {
        software: {
          type: 'array',
          items: { type: 'string' },
          description: '所需软件'
        },
        hardware: {
          type: 'string',
          description: '硬件要求'
        },
        dependencies: {
          type: 'array',
          items: { type: 'string' },
          description: '依赖项'
        }
      }
    },
    
    links: {
      type: 'object',
      properties: {
        demo_video: {
          type: 'string',
          format: 'uri',
          description: '演示视频链接'
        },
        tutorial: {
          type: 'string',
          format: 'uri',
          description: '教程链接'
        },
        documentation: {
          type: 'string',
          format: 'uri',
          description: '文档链接'
        },
        community: {
          type: 'string',
          format: 'uri',
          description: '社区链接'
        }
      }
    },
    
    acknowledgements: {
      type: 'array',
      items: { type: 'string' },
      description: '致谢列表'
    },
    
    notes: {
      type: 'string',
      maxLength: 1000,
      description: '备注'
    }
  }
};

// Validation function
function validateVocaloidYAML(data) {
  const errors = [];
  
  // Check required fields
  for (const field of vocaloidSchema.required) {
    if (!data[field]) {
      errors.push(`Missing required field: ${field}`);
    }
  }
  
  // Validate field types and constraints
  for (const [field, definition] of Object.entries(vocaloidSchema.fields)) {
    if (data[field] !== undefined) {
      // Type validation
      if (definition.type === 'string' && typeof data[field] !== 'string') {
        errors.push(`Field ${field} must be a string`);
      } else if (definition.type === 'array' && !Array.isArray(data[field])) {
        errors.push(`Field ${field} must be an array`);
      } else if (definition.type === 'object' && (typeof data[field] !== 'object' || Array.isArray(data[field]))) {
        errors.push(`Field ${field} must be an object`);
      } else if (definition.type === 'integer' && !Number.isInteger(data[field])) {
        errors.push(`Field ${field} must be an integer`);
      } else if (definition.type === 'boolean' && typeof data[field] !== 'boolean') {
        errors.push(`Field ${field} must be a boolean`);
      }
      
      // String length validation
      if (definition.type === 'string' && definition.minLength && data[field].length < definition.minLength) {
        errors.push(`Field ${field} must be at least ${definition.minLength} characters`);
      }
      if (definition.type === 'string' && definition.maxLength && data[field].length > definition.maxLength) {
        errors.push(`Field ${field} must be at most ${definition.maxLength} characters`);
      }
      
      // Array validation
      if (definition.type === 'array' && definition.minItems && data[field].length < definition.minItems) {
        errors.push(`Field ${field} must have at least ${definition.minItems} items`);
      }
      
      // Enum validation
      if (definition.enum && !definition.enum.includes(data[field])) {
        errors.push(`Field ${field} must be one of: ${definition.enum.join(', ')}`);
      }
      
      // Pattern validation
      if (definition.pattern && !new RegExp(definition.pattern).test(data[field])) {
        errors.push(`Field ${field} does not match required pattern`);
      }
      
      // Nested object validation (simplified)
      if (definition.type === 'object' && definition.properties) {
        for (const [subField, subDef] of Object.entries(definition.properties)) {
          if (data[field][subField] !== undefined) {
            // Basic type check for nested fields
            if (subDef.type === 'string' && typeof data[field][subField] !== 'string') {
              errors.push(`Field ${field}.${subField} must be a string`);
            }
          }
        }
      }
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}

// Default vocaloid.yaml template
const defaultTemplate = `# Vocaloid Metadata
# 虚拟歌手元信息配置文件

name: "虚拟歌手名称"
source: "声源名称"
gender: "female"  # male, female, other, unknown
summary: "简短概述（10-500字）"
description: |
  详细描述，支持多行文本。
  可以使用Markdown格式。

languages:
  - "zh-CN"
  - "en"

contact:
  email: "contact@example.com"
  discord: "username#1234"  # 可选
  twitter: "@username"      # 可选
  github: "username"        # 可选
  website: "https://example.com"  # 可选

vocab_type: "歌唱"  # 歌唱, 语音合成, 歌唱+语音合成, 其他
style: ["流行", "古风"]  # 可选
tags: ["标签1", "标签2"]  # 可选

version: "1.0.0"
release_date: "2024-01-01"  # 可选
creator: "创作者名称"  # 可选，可覆盖GitHub账户名
contributors: ["贡献者1", "贡献者2"]  # 可选

technical_details:  # 可选
  sample_rate: 44100
  bit_depth: 16
  format: "pth"
  framework: "PyTorch"
  parameters: 1000000
  training_data: "训练数据描述"

license:
  type: "CC-BY-NC-4.0"
  terms: |
    使用和分享规约文本。
    详细说明使用条件。
  commercial_allowed: false
  attribution_required: true
  share_alike: false
  modifications_allowed: true

requirements:  # 可选
  software: ["软件1", "软件2"]
  hardware: "硬件要求描述"
  dependencies: ["依赖1", "依赖2"]

links:  # 可选
  demo_video: "https://example.com/demo"
  tutorial: "https://example.com/tutorial"
  documentation: "https://example.com/docs"
  community: "https://example.com/community"

acknowledgements: ["感谢1", "感谢2"]  # 可选
notes: "备注信息"  # 可选
`;

module.exports = {
  vocaloidSchema,
  validateVocaloidYAML,
  defaultTemplate
};