---
title: Add your own code
description: Business rules, extra endpoints, screens and settings that survive regeneration.
---

Put your code in the files that are yours. They start with a comment saying so, and StackFoundry never overwrites them.

| You want to | Edit |
|---|---|
| Add a rule when a record is created or changed | `<entity>.service.ts` |
| Add an endpoint or provider for one entity | `<entity>.module.ts` |
| Add a module to the application | `apps/api/src/app.module.ts` |
| Add or replace a permission | `apps/api/src/security/policies/policy-extensions.ts` |
| React to events | `apps/api/src/messaging/event-handlers.ts` |
| Define a long-running process | `apps/api/src/sagas/sagas.ts` |
| Adjust what a web form sends | `custom/<entity>-extensions.ts` in the web app |
| Add or change Compose services | `infrastructure/docker/compose.override.yaml` |
| Add tests | `tests/custom/` |

## A business rule

Each service of yours extends the generated one. Override a method and call `super`:

```ts title="apps/api/src/modules/core/entities/book/services/book.service.ts"
import { BadRequestException, Injectable } from '@nestjs/common';
import type { CreateBookDto } from '../dto/create-book.dto.generated.js';
import { BookGeneratedService } from './book.service.generated.js';

@Injectable()
export class BookService extends BookGeneratedService {
  override async create(dto: CreateBookDto) {
    if (dto.format === 'EBOOK' && Number(dto.price) > 100) {
      throw new BadRequestException('An e-book may not cost more than 100.');
    }
    return super.create(dto);
  }
}
```

The generated method still does the validation, audit entry and transaction.

## An extra endpoint

Write a normal NestJS controller and register it in the entity's module. Access is denied by default, so the endpoint needs a decorator from `security/decorators.generated.ts` that says who may call it. Copy the pattern from the entity's generated controller.

## Hooks in the web app

```ts title="custom/product-extensions.ts"
export const productExtensions: ProductExtensions = {
  beforeCreate: body => ({ ...body, name: body.name.trim() }),
};
```

`beforeUpdate` works the same way.

## Shared files

`package.json`, `README.md` and a few other files are written by both of you. StackFoundry merges your edits with its own. In files with marked zones, write between the markers:

```html
<!-- stackfoundry-custom-start readme -->
Your notes.
<!-- stackfoundry-custom-end readme -->
```

You can add scripts and dependencies to `package.json` directly.

## If you edited a generated file

`generate` stops, lists the file and writes nothing. You can:

1. move the change into one of your own files (recommended), then restore the generated file with Git
2. run `stackfoundry generate --force`, which overwrites your edit after saving a copy in `.stackfoundry/backups/`

`--force` never touches your own files or existing migrations.
