import { IsString, IsObject, IsOptional, IsEmail, IsArray, ValidateNested } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

class RecipientDto {
  @ApiProperty({ example: 'user@company.com', description: 'Recipient email address' })
  @IsEmail()
  email: string;

  @ApiPropertyOptional({ example: { userName: 'John', companyName: 'Ruiji' }, description: 'Variables for this recipient' })
  @IsOptional()
  @IsObject()
  variables?: Record<string, string>;
}

export class SendBulkEmailDto {
  @ApiProperty({ example: 'welcome-email', description: 'Template name to use' })
  @IsString()
  templateName: string;

  @ApiProperty({ 
    type: [RecipientDto], 
    description: 'List of recipients',
    example: [
      { email: 'user1@company.com', variables: { userName: 'John' } },
      { email: 'user2@company.com', variables: { userName: 'Jane' } }
    ]
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RecipientDto)
  recipients: RecipientDto[];

  @ApiPropertyOptional({ example: { companyName: 'Ruiji' }, description: 'Common variables for all recipients' })
  @IsOptional()
  @IsObject()
  commonVariables?: Record<string, string>;
}
