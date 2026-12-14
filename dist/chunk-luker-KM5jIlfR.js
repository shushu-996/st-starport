const r=`<body class="__MODE__">\r
<div id="bg1"></div>\r
<div id="top-bar"></div>\r
<div id="top-settings-holder">\r
<div id="ai-config-button" class="drawer"><div class="drawer-toggle drawer-header">\r
<div id="leftNavDrawerIcon" class="drawer-icon fa-solid fa-sliders fa-fw __LEFT__Icon"></div></div>\r
<div id="left-nav-panel" class="drawer-content fillLeft __LEFT__Drawer">\r
<div id="left-nav-panelheader" class="fa-solid fa-grip drag-grabber"></div>\r
<div id="lm_button_panel_pin_div"><input type="checkbox" id="lm_button_panel_pin" inert="" autocomplete="off"><label inert=""><div class="unchecked fa-solid fa-unlock right_menu_button"></div><div class="checked fa-solid fa-lock right_menu_button"></div></label></div>\r
<div id="labModeWarning" class="redWarningBG textAlignCenter displayNone">疯狂实验室模式开启</div><a class="topRightInset" inert=""><span class="note-link-span fa-solid fa-circle-question"></span></a><div class="scrollableInner"><div class="flex-container flexNoGap" id="ai_response_configuration" style="display:flex">\r
<div id="respective-presets-block" class="width100p">\r
<div id="openai_api-presets" style="display:flex"><div><div class="margin0 title_restorable standoutHeader"><strong><span>对话补全预设</span></strong><div class="flex-container flexNoWrap gap3px preset_manager_header_actions">\r
<div id="import_oai_preset" class="margin0 menu_button menu_button_icon"><i class="fa-fw fa-solid fa-file-import"></i></div>\r
<div id="export_oai_preset" class="margin0 menu_button menu_button_icon"><i class="fa-fw fa-solid fa-file-export"></i></div>\r
<div id="delete_oai_preset" class="margin0 menu_button menu_button_icon"><i class="fa-fw fa-solid fa-trash-can"></i></div></div></div><div class="flex-container flexNoGap flexNoWrap preset_manager_select_row"><select id="settings_preset_openai" class="flex1 text_pole" inert=""><option>夏日来信</option></select>\r
<div id="luker_char_bound_preset_badge" class="luker-char-bound-preset-badge displayNone"><i class="fa-solid fa-link fa-fw"></i><span>角色卡绑定</span></div><div class="flex-container flexNoWrap marginLeft5 gap3px preset_manager_select_actions">\r
<div id="update_oai_preset" class="menu_button menu_button_icon"><i class="fa-fw fa-solid fa-save"></i></div><div class="menu_button menu_button_icon"><i class="fa-fw fa-solid fa-pencil"></i></div>\r
<div id="new_oai_preset" class="menu_button menu_button_icon"><i class="fa-fw fa-solid fa-file-circle-plus"></i></div></div></div></div></div></div>\r
<div id="respective-ranges-and-temps" class="width100p">\r
<div id="range_block_openai" style="display:block"><div class="range-block"><label class="checkbox_label" inert=""><input id="oai_max_context_unlocked" type="checkbox" checked inert="" autocomplete="off"><span>解锁上下文长度</span></label><div class="toggle-description justifyLeft"><span>AI可见的最大上下文长度</span></div></div><div class="range-block"><div class="range-block-title">上下文长度（以词符数计）</div><div class="range-block-range-and-counter"><div class="range-block-range"><input type="range" id="openai_max_context" value="8192" max="16384" inert="" autocomplete="off"></div><div class="range-block-counter"><input type="number" id="openai_max_context_counter" value="8192" inert="" autocomplete="off"></div></div></div><div class="range-block"><div class="range-block-title">最大回复长度（以词符数计）</div><div class="wide100p"><input type="number" id="openai_max_tokens" class="text_pole" value="2048" inert="" autocomplete="off"></div></div><div class="range-block"><div class="range-block-title">每次生成多个备选回复</div><div class="wide100p"><input type="number" id="n_openai" class="text_pole" value="1" inert="" autocomplete="off"></div></div><div class="inline-drawer m-t-1 wide100p"><div class="inline-drawer-toggle inline-drawer-header"><b>生成参数</b><div class="fa-solid fa-circle-chevron-down inline-drawer-icon down"></div></div><div class="inline-drawer-content" style="display:block"><div class="range-block"><label class="checkbox_label widthFreeExpand" inert=""><input id="stream_toggle" type="checkbox" checked inert="" autocomplete="off"><span>流式传输</span></label><div class="toggle-description justifyLeft"><span>随着回复的生成，逐词逐句地显示结果。</span><br><span>当此选项关闭时，回复将在完成后一次性显示。</span></div></div><div class="range-block"><div class="range-block-title">温度</div><div class="range-block-range-and-counter"><div class="range-block-range"><input type="range" id="temp_openai" value="0.85" inert="" autocomplete="off"></div><div class="range-block-counter"><input type="number" id="temp_counter_openai" value="0.85" inert="" autocomplete="off"></div></div></div><div class="range-block"><div class="range-block-title">频率惩罚</div><div class="range-block-range-and-counter"><div class="range-block-range"><input type="range" id="freq_pen_openai" value="0" inert="" autocomplete="off"></div><div class="range-block-counter"><input type="number" id="freq_pen_counter_openai" value="0" inert="" autocomplete="off"></div></div></div><div class="range-block"><div class="range-block-title">存在惩罚</div><div class="range-block-range-and-counter"><div class="range-block-range"><input type="range" id="pres_pen_openai" value="0" inert="" autocomplete="off"></div><div class="range-block-counter"><input type="number" id="pres_pen_counter_openai" value="0" inert="" autocomplete="off"></div></div></div><div class="range-block"><div class="range-block-title">Top K</div><div class="range-block-range-and-counter"><div class="range-block-range"><input type="range" id="top_k_openai" value="0" inert="" autocomplete="off"></div><div class="range-block-counter"><input type="number" id="top_k_counter_openai" value="0" inert="" autocomplete="off"></div></div></div><div class="range-block"><div class="range-block-title">Top P</div><div class="range-block-range-and-counter"><div class="range-block-range"><input type="range" id="top_p_openai" value="0.95" inert="" autocomplete="off"></div><div class="range-block-counter"><input type="number" id="top_p_counter_openai" value="0.95" inert="" autocomplete="off"></div></div></div><div class="range-block"><div class="range-block-title">重复惩罚</div><div class="range-block-range-and-counter"><div class="range-block-range"><input type="range" id="repetition_penalty_openai" inert="" autocomplete="off"></div><div class="range-block-counter"><input type="number" id="repetition_penalty_counter_openai" inert="" autocomplete="off"></div></div></div><div class="range-block"><div class="range-block-title">Min P</div><div class="range-block-range-and-counter"><div class="range-block-range"><input type="range" id="min_p_openai" inert="" autocomplete="off"></div><div class="range-block-counter"><input type="number" id="min_p_counter_openai" inert="" autocomplete="off"></div></div></div><div class="range-block"><div class="range-block-title">Top A</div><div class="range-block-range-and-counter"><div class="range-block-range"><input type="range" id="top_a_openai" inert="" autocomplete="off"></div><div class="range-block-counter"><input type="number" id="top_a_counter_openai" inert="" autocomplete="off"></div></div></div></div></div><div class="inline-drawer m-t-1 wide100p"><div class="inline-drawer-toggle inline-drawer-header"><b>快速提示词编辑</b><div class="fa-solid fa-circle-chevron-down inline-drawer-icon down"></div></div><div class="inline-drawer-content"><div class="range-block m-t-1"><div class="justifyLeft">主要</div><i class="editor_maximize fa-solid fa-maximize right_menu_button"></i><div class="wide100p"><textarea id="main_prompt_quick_edit_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div><div class="range-block m-t-1"><div class="justifyLeft">辅助的</div><i class="editor_maximize fa-solid fa-maximize right_menu_button"></i><div class="wide100p"><textarea id="nsfw_prompt_quick_edit_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div><div class="range-block m-t-1"><div class="justifyLeft">后续历史指令</div><i class="editor_maximize fa-solid fa-maximize right_menu_button"></i><div class="wide100p"><textarea id="jailbreak_prompt_quick_edit_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div></div></div><div class="inline-drawer wide100p"><div class="inline-drawer-toggle inline-drawer-header"><b>实用提示词</b><div class="fa-solid fa-circle-chevron-down inline-drawer-icon down"></div></div><div class="inline-drawer-content"><div class="range-block m-t-1"><div class="range-block-title openai_restorable"><span>世界信息格式模板</span>\r
<div id="wi_format_restore" class="right_menu_button"><div class="fa-solid fa-clock-rotate-left"></div></div></div><div class="toggle-description justifyLeft"><span>在插入提示词之前包裹激活的世界信息条目。</span><span>使用</span><code>{0}</code><span>标记插入内容的位置。</span></div><div class="wide100p"><textarea id="wi_format_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div><div class="range-block m-t-1"><div class="range-block-title openai_restorable"><span>场景格式模板</span>\r
<div id="scenario_format_restore" class="right_menu_button"><div class="fa-solid fa-clock-rotate-left"></div></div></div><div class="toggle-description justifyLeft"><span>使用</span><code>{{scenario}}</code><span>标记插入内容的位置。</span></div><div class="wide100p"><textarea id="scenario_format_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div><div class="range-block m-t-1"><div class="range-block-title openai_restorable"><span>角色设定格式模板</span>\r
<div id="personality_format_restore" class="right_menu_button"><div class="fa-solid fa-clock-rotate-left"></div></div></div><div class="toggle-description justifyLeft"><span>使用</span><code>{{personality}}</code><span>标记插入内容的位置。</span></div><div class="wide100p"><textarea id="personality_format_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div><div class="range-block m-t-1"><div class="range-block-title openai_restorable"><span>群聊推进提示词模板</span>\r
<div id="group_nudge_prompt_restore" class="right_menu_button"><div class="fa-solid fa-clock-rotate-left"></div></div></div><div class="toggle-description justifyLeft"><span>在群聊记录的末尾发送，以强制特定角色回复。</span></div><div class="wide100p"><textarea id="group_nudge_prompt_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div><div class="range-block m-t-1"><div class="range-block-title openai_restorable"><span>新聊天</span>\r
<div id="newchat_prompt_restore" class="right_menu_button"><div class="fa-solid fa-clock-rotate-left"></div></div></div><div class="toggle-description justifyLeft"><span>设置在聊天历史的开头，表示新的聊天即将开始。</span></div><div class="wide100p"><textarea id="newchat_prompt_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div><div class="range-block m-t-1"><div class="range-block-title openai_restorable"><span>新群聊</span>\r
<div id="newgroupchat_prompt_restore" class="right_menu_button"><div class="fa-solid fa-clock-rotate-left"></div></div></div><div class="toggle-description justifyLeft"><span>设置在聊天记录的开头，表示新的群聊即将开始。</span></div><div class="wide100p"><textarea id="newgroupchat_prompt_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div><div class="range-block m-t-1"><div class="range-block-title openai_restorable"><span>新示例聊天</span>\r
<div id="newexamplechat_prompt_restore" class="right_menu_button"><div class="fa-solid fa-clock-rotate-left"></div></div></div><div class="toggle-description justifyLeft"><span>设置在对话示例的开头，以表明新的示例聊天即将开始。</span></div><div class="wide100p"><textarea id="newexamplechat_prompt_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div><div class="range-block m-t-1"><div class="range-block-title openai_restorable"><span>继续推进</span>\r
<div id="continue_nudge_prompt_restore" class="right_menu_button"><div class="fa-solid fa-clock-rotate-left"></div></div></div><div class="toggle-description justifyLeft"><span>当按下继续按钮时在聊天记录的末尾设置。</span></div><div class="wide100p"><textarea id="continue_nudge_prompt_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div><div class="range-block m-t-1"><div class="range-block-title justifyLeft">替换空消息</div><div class="toggle-description justifyLeft"><span>当文本框为空时，发送此文本而不是空白。</span></div><div class="wide100p"><textarea id="send_if_empty_textarea" class="text_pole textarea_compact autoSetHeight" placeholder="—" inert="" autocomplete="off"></textarea></div></div></div></div><div class="range-block"><div class="range-block-title justifyLeft">种子</div><div class="toggle-description justifyLeft">设置此值以得到确定性结果。使用 -1 表示随机种子。</div><div class="wide100p"><input type="number" id="seed_openai" class="text_pole" inert="" autocomplete="off"></div></div></div></div>\r
<div id="advanced-ai-config-block" class="width100p">\r
<div id="openai_settings" style="display:block"><div class=""><div class="inline-drawer wide100p flexFlowColumn"><div class="inline-drawer-toggle inline-drawer-header"><div class="flex-container alignItemsCenter"><b>角色名称行为</b><span class="opacity50p fa-solid fa-circle-info"></span><small class="flexBasis100p">(<span id="character_names_display"></span>)</small></div><div class="fa-solid fa-circle-chevron-down inline-drawer-icon down"></div></div><div class="inline-drawer-content"><label class="checkbox_label flexWrap alignItemsCenter" inert=""><input type="radio" id="character_names_none" inert="" autocomplete="off"><span>不导入</span><small class="flexBasis100p">不添加角色名称前缀。在群聊中可能导致错误行为，谨慎勾选。</small></label><label class="checkbox_label flexWrap alignItemsCenter" inert=""><input type="radio" id="character_names_default" inert="" autocomplete="off"><span>默认</span><small class="flexBasis100p">群聊和过去的角色除外。否则，请确保在提示词中提供了姓名。</small></label><label class="checkbox_label flexWrap alignItemsCenter" inert=""><input type="radio" id="character_names_completion" inert="" autocomplete="off"><span>补全对象</span><small class="flexBasis100p">适用限制：仅限拉丁字母数字和下划线。不适用于所有补全源，尤其是：Claude、MistralAI、Google。</small></label><label class="checkbox_label flexWrap alignItemsCenter" inert=""><input type="radio" id="character_names_content" inert="" autocomplete="off"><span>消息内容</span><small class="flexBasis100p">在消息内容中添加角色名称。</small></label><input type="hidden" id="names_behavior" class="displayNone" inert="" autocomplete="off"></div></div><div class="inline-drawer wide100p flexFlowColumn marginBot10"><div class="inline-drawer-toggle inline-drawer-header"><div class="flex-container alignItemsCenter"><b>继续后缀</b><span class="opacity50p fa-solid fa-circle-info"></span><small class="flexBasis100p">(<span id="continue_postfix_display"></span>)</small></div><div class="fa-solid fa-circle-chevron-down inline-drawer-icon down"></div></div><div class="inline-drawer-content"><label class="checkbox_label flexWrap alignItemsCenter" inert=""><input type="radio" id="continue_postfix_none" inert="" autocomplete="off"><span>不导入</span></label><label class="checkbox_label flexWrap alignItemsCenter" inert=""><input type="radio" id="continue_postfix_space" inert="" autocomplete="off"><span>空格</span></label><label class="checkbox_label flexWrap alignItemsCenter" inert=""><input type="radio" id="continue_postfix_newline" inert="" autocomplete="off"><span>换行</span></label><label class="checkbox_label flexWrap alignItemsCenter" inert=""><input type="radio" id="continue_postfix_double_newline" inert="" autocomplete="off"><span>双换行</span></label><input type="hidden" id="continue_postfix" class="displayNone" inert="" autocomplete="off"></div></div><div class="range-block"><label class="checkbox_label widthFreeExpand" inert=""><input id="continue_prefill" type="checkbox" inert="" autocomplete="off"><span>继续预填充</span></label><div class="toggle-description justifyLeft"><span>继续发送的是作为助手角色的最后一条消息，而不是带有指示的系统消息。</span></div></div><div class="range-block"><label class="checkbox_label widthFreeExpand" inert=""><input id="squash_system_messages" type="checkbox" inert="" autocomplete="off"><span>压缩系统消息</span></label><div class="toggle-description justifyLeft"><span>将连续的系统消息合并为一条（不包括示例对话），可能会提高一些模型的连贯性。</span></div></div><div class="range-block"><label class="checkbox_label widthFreeExpand" inert=""><input id="use_sysprompt" type="checkbox" inert="" autocomplete="off"><span><span>使用系统提示词</span></span></label><div class="toggle-description justifyLeft marginBot5"><span>为支持的模型发送系统提示词。如果禁用，则用户消息将添加到提示词的开头。</span></div></div><div class="range-block"><label class="checkbox_label flexWrap widthFreeExpand" inert=""><input id="openai_enable_web_search" type="checkbox" inert="" autocomplete="off"><span>启用联网搜索</span></label><div class="flexBasis100p toggle-description justifyLeft"><span>使用后端提供的联网搜索功能。</span><b>收费，每个提示词会多收 $0.02。</b></div></div><div class="range-block"><label class="checkbox_label flexWrap widthFreeExpand" inert=""><input id="openai_function_calling" type="checkbox" inert="" autocomplete="off"><span>启用函数调用</span>\r
<div id="openai_function_calling_supported"><i class="icon-supported fa-solid fa-circle-check"></i><i class="icon-unsupported fa-solid fa-circle-exclamation"></i></div></label><div class="flexBasis100p toggle-description justifyLeft"><span>允许使用</span><a inert="">功能工具</a>。<span>可以被各种扩展利用来提供附加功能。</span><strong>当提示词后处理设为「单一用户消息」时不支持。</strong></div>\r
<div id="tool_call_recurse_limit_block" class="range-block wide100p"><div class="range-block-title"><small>工具调用递归上限</small><div class="fa-solid fa-circle-info opacity50p margin5"></div></div><div class="range-block-range-and-counter"><div class="range-block-range"><input type="range" id="tool_call_recurse_limit" inert="" autocomplete="off"></div><div class="range-block-counter"><input type="number" id="tool_call_recurse_limit_counter" inert="" autocomplete="off"></div></div></div></div><div class="range-block"><div class="flex-container flexFlowColumn wide100p textAlignCenter marginTop10"><div class="flex-container oneline-dropdown"><label inert="">交错思维</label><select id="tool_reasoning_mode" inert=""><option>已禁用</option><option>自上一条用户消息起</option><option>活动工具链</option></select></div></div><div class="toggle-description justifyLeft"><span>发送前面助手轮次的推理并附在工具调用请求中，以维持交错思维上下文。</span></div>\r
<div id="openrouter_interleaved_thinking_disabled_hint" class="toggle-description justifyLeft" style="display:none;"><em>启用“请求模型推理”以使用交错思考。</em></div></div><div class="range-block"><label class="checkbox_label flexWrap widthFreeExpand" inert=""><input id="openai_media_inlining" type="checkbox" inert="" autocomplete="off"><span>发送内联媒体</span><div class="flex-container">\r
<div id="openai_image_inlining_supported"><i class="icon-supported fa-solid fa-image"></i><i class="icon-unsupported fa-solid fa-image"></i></div>\r
<div id="openai_video_inlining_supported"><i class="icon-supported fa-solid fa-film"></i><i class="icon-unsupported fa-solid fa-film"></i></div>\r
<div id="openai_audio_inlining_supported"><i class="icon-supported fa-solid fa-music"></i><i class="icon-unsupported fa-solid fa-music"></i></div></div></label>\r
<div id="image_inlining_hint" class="flexBasis100p toggle-description justifyLeft"><span>如果模型支持，就可以在提示词中发送媒体文件。</span><strong>视频必须在 20MB 以下且时长不超过1分钟。</strong><strong>音频必须小于 20 MB。</strong></div><div class="flex-container flexFlowColumn wide100p textAlignCenter marginTop10"><div class="flex-container oneline-dropdown"><label inert="">图片画质</label><select id="openai_inline_image_quality" inert=""><option>自动</option><option>低</option><option>高</option></select></div></div></div>\r
<div id="request_images_block" class="range-block"><label class="checkbox_label widthFreeExpand" inert=""><input id="openai_request_images" type="checkbox" inert="" autocomplete="off"><span><span>请求图片返回</span><i class="opacity50p fa-solid fa-circle-info"></i></span></label><div class="toggle-description justifyLeft marginBot5"><span>允许模型返回图片附件。</span><em>与函数调用不兼容，是否支持联网搜索取决于所选图像模型。</em></div>\r
<div id="request_images_settings" class="flex-container wide100p textAlignCenter"><div class="flex1"><label inert=""><small>分辨率</small></label><select id="request_image_resolution" class="text_pole" inert=""><option>自动</option><option>1K</option><option>2K</option><option>4K</option></select></div><div class="flex1"><label inert=""><small>宽高比</small></label><select id="request_image_aspect_ratio" class="text_pole" inert=""><option>自动</option><option>1:1</option><option>9:16</option><option>16:9</option><option>3:4</option><option>4:3</option><option>3:2</option><option>2:3</option><option>5:4</option><option>4:5</option><option>21:9</option></select></div></div></div><div class="range-block" id="openai_show_thoughts_block"><label class="checkbox_label widthFreeExpand" inert=""><input id="openai_show_thoughts" type="checkbox" inert="" autocomplete="off"><span>显示思维链</span></label><div class="toggle-description justifyLeft marginBot5"><strong>此设置只影响思维链是否可见。</strong></div></div><div class="flex-container flexFlowColumn wide100p textAlignCenter marginTop10" id="openai_reasoning_effort_block"><div class="flex-container oneline-dropdown"><label inert=""><span>推理强度</span><a class="opacity50p fa-solid fa-circle-question" inert=""></a></label><select id="openai_reasoning_effort" inert=""><option>自动</option><option>关闭</option><option>极低</option><option>低</option><option>中</option><option>高</option><option>极高</option><option>最高</option></select><small id="openai_reasoning_effort_hint" class="toggle-description justifyLeft marginBot5"></small></div></div><div class="flex-container flexFlowColumn wide100p textAlignCenter marginTop10"><div class="flex-container oneline-dropdown"><label inert=""><span>详细程度</span></label><select id="openai_verbosity" inert=""><option>自动</option><option>低</option><option>中</option><option>高</option></select><div class="toggle-description justifyLeft marginBot5">限制模型回复的详略程度。</div><strong class="toggle-description justifyLeft marginBot5">\r
                                                On adaptive-thinking Claude models, a non-automatic Reasoning Effort takes precedence over Verbosity.\r
                                            </strong></div></div><div class="range-block"><div class="wide100p"><div class="flex-container alignItemsCenter"><span id="claude_assistant_prefill_text">AI预填</span><i class="editor_maximize fa-solid fa-maximize right_menu_button"></i></div><textarea id="claude_assistant_prefill" class="text_pole textarea_compact autoSetHeight" placeholder="以如下内容开始Claude的回答..." inert="" autocomplete="off"></textarea></div>\r
<div id="claude_function_prefill_warning"><i class="fa-solid fa-circle-info"></i><span>Prefills won't work when function calling is enabled and any tools are registered.</span></div></div></div><div class="range-block"><label class="checkbox_label flexWrap" inert=""><input id="kimi_partial_mode" type="checkbox" inert="" autocomplete="off"><span class="horizontalCheck">Kimi 部分预填充模式</span></label>\r
<div id="kimi_partial_config" class="wide100p"><div class="flex-container alignItemsCenter"><span id="kimi_partial_content_text">部分预填充内容</span><i class="editor_maximize fa-solid fa-maximize right_menu_button"></i></div><textarea id="kimi_partial_content" class="text_pole textarea_compact autoSetHeight" placeholder="以如下内容开始Kimi的回答..." inert="" autocomplete="off"></textarea><div class="range-block-title">预填充名称来源</div><select id="kimi_partial_name_source" class="text_pole" inert=""><option>不设置名称</option><option>使用角色卡名称</option><option>手动输入名称</option></select>\r
<div id="kimi_partial_name_block" class="displayNone"><div class="flex-container alignItemsCenter"><span id="kimi_partial_name_text">预填充名称</span><i class="editor_maximize fa-solid fa-maximize right_menu_button"></i></div><input id="kimi_partial_name" type="text" class="text_pole wide100p" placeholder="锚定回复口吻的预填充名称" inert="" autocomplete="off"></div>\r
<div id="kimi_partial_warning"><i class="fa-solid fa-circle-info"></i><span>注册工具或启用结构化输出时，部分预填充将被忽略。</span></div></div></div><div class="range-block m-t-1">\r
<div id="logit_bias_openai" class="range-block-title openai_restorable">Logit 偏置</div><div class="toggle-description justifyLeft"><span>有助于禁止或加强某些单词的使用</span><span>确认使用以下工具进行词符解析</span><a inert="">分词器</a>。</div><div class="openai_logit_bias_preset_form"><select id="openai_logit_bias_preset" inert=""></select><i id="openai_logit_bias_new_preset" class="menu_button fa-solid fa-plus"></i><i id="openai_logit_bias_import_preset" class="menu_button fa-solid fa-file-import"></i><i id="openai_logit_bias_export_preset" class="menu_button fa-solid fa-file-export"></i><i id="openai_logit_bias_delete_preset" class="menu_button fa-solid fa-trash-can"></i></div><div class="inline-drawer wide100p"><div class="inline-drawer-toggle inline-drawer-header"><b>查看/编辑偏置预设</b><div class="fa-solid fa-circle-chevron-down inline-drawer-icon down"></div></div><div class="inline-drawer-content">\r
<div id="openai_logit_bias_new_entry" class="menu_button wide100p flex-container justifyCenter">添加偏置条目</div><div class="openai_logit_bias_list"></div><div class="m-t-1"><small><i class="fa-solid fa-lightbulb"></i><span>大多数词符都有一个前导空格。</span></small></div></div></div></div><div class="range-block m-b-1">\r
<div id="completion_prompt_manager"></div></div></div></div></div></div></div></div>\r
<div id="sys-settings-button" class="drawer"><div class="drawer-toggle drawer-header">\r
<div id="API-status-top" class="drawer-icon fa-solid fa-plug-circle-exclamation fa-fw closedIcon"></div></div></div>\r
<div id="advanced-formatting-button" class="drawer"><div class="drawer-toggle"><div class="drawer-icon fa-solid fa-font fa-fw closedIcon"></div></div></div>\r
<div id="WI-SP-button" class="drawer"><div class="drawer-toggle drawer-header">\r
<div id="WIDrawerIcon" class="drawer-icon fa-solid fa-book-atlas fa-fw closedIcon "></div></div></div>\r
<div id="user-settings-button" class="drawer"><div class="drawer-toggle"><div class="drawer-icon fa-solid fa-user-cog fa-fw closedIcon"></div></div></div>\r
<div id="backgrounds-button" class="drawer">\r
<div id="backgrounds-drawer-toggle" class="drawer-toggle drawer-header"><div class="drawer-icon fa-solid fa-panorama fa-fw closedIcon"></div></div></div>\r
<div id="extensions-settings-button" class="drawer"><div class="drawer-toggle"><div class="drawer-icon fa-solid fa-cubes fa-fw closedIcon"></div></div></div>\r
<div id="persona-management-button" class="drawer"><div class="drawer-toggle"><div class="drawer-icon fa-solid fa-face-smile fa-fw closedIcon"></div></div></div>\r
<div id="rightNavHolder" class="drawer">\r
<div id="unimportantYes" class="drawer-toggle drawer-header">\r
<div id="rightNavDrawerIcon" class="drawer-icon fa-solid fa-address-card fa-fw __RIGHT__Icon"></div></div><nav id="right-nav-panel" class="drawer-content __RIGHT__Drawer fillRight">\r
<div id="right-nav-panelheader" class="fa-solid fa-grip drag-grabber"></div>\r
<div id="CharListButtonAndHotSwaps" class="flex-container flexnowrap"><div class="flexFlowColumn flex-container">\r
<div id="rm_button_panel_pin_div" class="alignitemsflexstart"><input type="checkbox" id="rm_button_panel_pin" inert="" autocomplete="off"><label inert=""><div class="fa-solid unchecked fa-unlock right_menu_button"></div><div class="fa-solid checked fa-lock right_menu_button"></div></label></div><div class="right_menu_button fa-solid fa-list-ul" id="rm_button_characters"></div></div>\r
<div id="HotSwapWrapper" class="alignitemscenter flex-container margin0auto wide100p"><div class="hotswap avatars_inline scroll-reset-container expander"></div></div></div>\r
<div id="rm_PinAndTabs">\r
<div id="right-nav-panel-tabs" class="">\r
<div id="rm_button_selected_ch"><h2 class="interactable"></h2></div>\r
<div id="result_info" class="flex-container" style="display: none;">\r
<div id="result_info_text"><div><strong id="result_info_total_tokens"><span>正在计算...</span></strong><span>人设词符数</span></div><div><small>\r
                                        (<span id="result_info_permanent_tokens"></span><span>恒定的</span>)\r
                                    </small></div></div><a id="chartokenwarning" class="right_menu_button fa-solid fa-triangle-exclamation" inert=""></a><i class="fa-solid fa-ranking-star right_menu_button rm_stats_button"></i><i id="hideCharPanelAvatarButton" class="fa-solid fa-eye right_menu_button"></i></div></div></div><div class="scrollableInner">\r
<div id="rm_characters_block" class="right_menu" style="display:flex">\r
<div id="charListFixedTop">\r
<div id="rm_button_bar">\r
<div id="rm_button_create" class="menu_button fa-solid fa-user-plus"></div>\r
<div id="character_import_button" class="menu_button fa-solid fa-file-import"></div>\r
<div id="external_import_button" class="menu_button fa-solid fa-cloud-arrow-down"></div>\r
<div id="rm_button_group_chats" class="menu_button fa-solid fa-users-gear"></div>\r
<div id="rm_buttons_container"></div><select id="character_sort_order" class="flex1 text_pole textarea_compact" inert=""><option hidden>搜索</option><option>搜索</option><option>Z-A</option><option>最新</option><option>最旧</option><option>收藏夹</option><option selected>最近</option><option>最多聊天</option><option>最少聊天</option><option>最多词符</option><option>最少词符</option><option>随机</option></select>\r
<div id="rm_button_search" class="right_menu_button fa-fw fa-solid fa-search"></div></div>\r
<div id="form_character_search_form"><input id="character_search_bar" class="text_pole textarea_compact width100p" type="search" placeholder="搜索…" inert="" autocomplete="off"></div><div class="rm_tag_controls"><div class="tags rm_tag_filter"></div><div class="tags rm_tag_bogus_drilldown"></div></div></div>\r
<div id="rm_print_characters_pagination"><i id="charListGridToggle" class="fa-solid fa-table-cells-large menu_button"></i><i id="bulkEditButton" class="fa-solid fa-edit menu_button bulkEditButton"></i>\r
<div id="bulkSelectedCount" class="bulkEditOptionElement paginationjs-nav"></div><i id="bulkSelectAllButton" class="fa-solid fa-check-double menu_button bulkEditOptionElement bulkSelectAllButton" style="display: none;"></i><i id="bulkDeleteButton" class="fa-solid fa-trash menu_button bulkEditOptionElement bulkDeleteButton" style="display: none;"></i></div>\r
<div id="rm_print_characters_block" class="flexFlowColumn"><div class="character_select entity_block flex-container wide100p alignitemsflexstart" id="" chid="0"><div class="avatar"><img src="__AVATAR0__"></div><div class="flex-container wide100pLess70px character_select_container"><div class="wide100p character_name_block"><span class="ch_name">江屿</span><small class="ch_additional_info character_version">v1.0</small></div><input class="ch_fav" hidden inert="" autocomplete="off"><div class="ch_description">迟到的夏日来信</div><div class="tags tags_inline"><span id="" class="tag"><span class="tag_name">海边</span></span></div></div></div><div class="character_select entity_block flex-container wide100p alignitemsflexstart" id="" chid="1"><div class="avatar"><img src="__AVATAR1__"></div><div class="flex-container wide100pLess70px character_select_container"><div class="wide100p character_name_block"><span class="ch_name">夏禾</span><small class="ch_additional_info character_version">v1.1</small></div><input class="ch_fav" hidden inert="" autocomplete="off"><div class="ch_description">雨天的咖啡馆</div><div class="tags tags_inline"><span id="" class="tag"><span class="tag_name">旧友</span></span></div></div></div><div class="character_select entity_block flex-container wide100p alignitemsflexstart" id="" chid="2"><div class="avatar"><img src="__AVATAR0__"></div><div class="flex-container wide100pLess70px character_select_container"><div class="wide100p character_name_block"><span class="ch_name">南枝</span><small class="ch_additional_info character_version">v1.2</small></div><input class="ch_fav" hidden inert="" autocomplete="off"><div class="ch_description">花店开门之前</div><div class="tags tags_inline"><span id="" class="tag"><span class="tag_name">花店</span></span></div></div></div><div class="character_select entity_block flex-container wide100p alignitemsflexstart" id="" chid="3"><div class="avatar"><img src="__AVATAR1__"></div><div class="flex-container wide100pLess70px character_select_container"><div class="wide100p character_name_block"><span class="ch_name">明川</span><small class="ch_additional_info character_version">v1.3</small></div><input class="ch_fav" hidden inert="" autocomplete="off"><div class="ch_description">山间邮局</div><div class="tags tags_inline"><span id="" class="tag"><span class="tag_name">旅行</span></span></div></div></div><div class="character_select entity_block flex-container wide100p alignitemsflexstart" id="" chid="4"><div class="avatar"><img src="__AVATAR0__"></div><div class="flex-container wide100pLess70px character_select_container"><div class="wide100p character_name_block"><span class="ch_name">小满</span><small class="ch_additional_info character_version">v1.4</small></div><input class="ch_fav" hidden inert="" autocomplete="off"><div class="ch_description">阳光下的小镇书屋</div><div class="tags tags_inline"><span id="" class="tag"><span class="tag_name">日常</span></span></div></div></div><div class="character_select entity_block flex-container wide100p alignitemsflexstart" id="" chid="5"><div class="avatar"><img src="__AVATAR1__"></div><div class="flex-container wide100pLess70px character_select_container"><div class="wide100p character_name_block"><span class="ch_name">林岚</span><small class="ch_additional_info character_version">v1.5</small></div><input class="ch_fav" hidden inert="" autocomplete="off"><div class="ch_description">最后一班夜航船</div><div class="tags tags_inline"><span id="" class="tag"><span class="tag_name">夜航</span></span></div></div></div></div></div></div></nav></div></div>\r
<div id="sheld">\r
<div id="sheldheader" class="fa-solid fa-grip drag-grabber"></div>\r
<div id="chat">\r
<div class="mes" mesid="0" is_user="false" is_system="false"><div class="for_checkbox"></div><input type="checkbox" class="del_checkbox" inert="" autocomplete="off"><div class="mesAvatarWrapper"><div class="avatar"><img src="__AVATAR0__"></div><div class="mesIDDisplay">#0</div><div class="mes_timer"></div><div class="tokenCounterDisplay"></div></div><div class="swipe_left fa-solid fa-chevron-left"></div><div class="mes_block"><div class="ch_name flex-container justifySpaceBetween"><div class="flex-container flex1 alignitemscenter"><div class="flex-container alignItemsBaseline"><span class="name_text">江屿</span><i class="mes_ghost fa-solid fa-ghost"></i><small class="timestamp">20:16</small></div></div><div class="mes_buttons"><div class="mes_button extraMesButtonsHint fa-solid fa-ellipsis"></div><div class="extraMesButtons"><div class="mes_button mes_translate fa-solid fa-language"></div><div class="mes_button sd_message_gen fa-solid fa-paintbrush"></div><div class="mes_button sd_illustration_gen fa-solid fa-image"></div><div class="mes_button mes_narrate fa-solid fa-bullhorn"></div><div class="mes_button mes_prompt fa-solid fa-square-poll-horizontal " style="display: none;"></div><div class="mes_button mes_hide fa-solid fa-eye"></div><div class="mes_button mes_unhide fa-solid fa-eye-slash"></div><div class="mes_button mes_media_gallery fa-solid fa-photo-film"></div><div class="mes_button mes_media_list fa-solid fa-table-cells-large"></div><div class="mes_button mes_embed fa-solid fa-paperclip"></div><div class="mes_button mes_var_ops fa-solid fa-flask" style="display: none;"></div><div class="mes_button mes_swipe_picker fa-solid fa-bookmark" style="display: none;"></div><div class="mes_button mes_create_bookmark fa-regular fa-solid fa-flag-checkered"></div><div class="mes_button mes_create_branch fa-regular fa-code-branch"></div><div class="mes_button mes_split_chat fa-regular fa-scissors"></div><div class="mes_button mes_copy fa-solid fa-copy "></div></div><div class="mes_button mes_bookmark fa-solid fa-flag"></div><div class="mes_button mes_edit fa-solid fa-pencil "></div></div><div class="mes_edit_buttons"><div class="mes_edit_done menu_button  fa-solid fa-check"></div><div class="mes_edit_copy menu_button  fa-solid fa-copy"></div><div class="mes_edit_add_reasoning menu_button fa-solid fa-lightbulb"></div><div class="mes_edit_delete menu_button  fa-solid fa-trash-can"></div><div class="mes_edit_up menu_button  fa-solid fa-chevron-up "></div><div class="mes_edit_down menu_button  fa-solid fa-chevron-down"></div><div class="mes_edit_cancel menu_button  fa-solid fa-xmark"></div></div></div><details class="mes_reasoning_details"><summary class="mes_reasoning_summary flex-container"><div class="mes_reasoning_header_block flex-container"><div class="mes_reasoning_header flex-container"><span class="mes_reasoning_header_title">思考了一会</span><div class="mes_reasoning_arrow fa-solid fa-chevron-up"></div></div></div><div class="mes_reasoning_actions flex-container"><div class="mes_reasoning_edit_done menu_button edit_button fa-solid fa-check"></div><div class="mes_reasoning_delete menu_button edit_button fa-solid fa-trash-can"></div><div class="mes_reasoning_edit_cancel menu_button edit_button fa-solid fa-xmark"></div><div class="mes_reasoning_close_all mes_button fa-solid fa-minimize"></div><div class="mes_reasoning_copy mes_button fa-solid fa-copy"></div><div class="mes_reasoning_edit mes_button fa-solid fa-pencil"></div></div></summary><div class="mes_reasoning"></div></details><div class="mes_text"><p><em>他把装着橘子汽水的纸袋搁在长椅上，抬头看了看海面。</em></p><p><q>等灯塔再亮一次，就闭上眼睛。</q></p></div><div class="mes_citations_wrapper"></div><div class="mes_media_wrapper"></div><div class="mes_file_wrapper"></div><div class="mes_bias"></div></div><div class="flex-container swipeRightBlock flexFlowColumn flexNoGap"><div class="swipe_right fa-solid fa-chevron-right"></div><div class="swipes-counter"></div></div></div>\r
<div class="mes" mesid="1" is_user="true" is_system="false"><div class="for_checkbox"></div><input type="checkbox" class="del_checkbox" inert="" autocomplete="off"><div class="mesAvatarWrapper"><div class="avatar"><img src="__AVATAR1__"></div><div class="mesIDDisplay">#1</div><div class="mes_timer"></div><div class="tokenCounterDisplay"></div></div><div class="swipe_left fa-solid fa-chevron-left"></div><div class="mes_block"><div class="ch_name flex-container justifySpaceBetween"><div class="flex-container flex1 alignitemscenter"><div class="flex-container alignItemsBaseline"><span class="name_text">你</span><i class="mes_ghost fa-solid fa-ghost"></i><small class="timestamp">20:17</small></div></div><div class="mes_buttons"><div class="mes_button extraMesButtonsHint fa-solid fa-ellipsis"></div><div class="extraMesButtons"><div class="mes_button mes_translate fa-solid fa-language"></div><div class="mes_button sd_message_gen fa-solid fa-paintbrush"></div><div class="mes_button sd_illustration_gen fa-solid fa-image"></div><div class="mes_button mes_narrate fa-solid fa-bullhorn"></div><div class="mes_button mes_prompt fa-solid fa-square-poll-horizontal " style="display: none;"></div><div class="mes_button mes_hide fa-solid fa-eye"></div><div class="mes_button mes_unhide fa-solid fa-eye-slash"></div><div class="mes_button mes_media_gallery fa-solid fa-photo-film"></div><div class="mes_button mes_media_list fa-solid fa-table-cells-large"></div><div class="mes_button mes_embed fa-solid fa-paperclip"></div><div class="mes_button mes_var_ops fa-solid fa-flask" style="display: none;"></div><div class="mes_button mes_swipe_picker fa-solid fa-bookmark" style="display: none;"></div><div class="mes_button mes_create_bookmark fa-regular fa-solid fa-flag-checkered"></div><div class="mes_button mes_create_branch fa-regular fa-code-branch"></div><div class="mes_button mes_split_chat fa-regular fa-scissors"></div><div class="mes_button mes_copy fa-solid fa-copy "></div></div><div class="mes_button mes_bookmark fa-solid fa-flag"></div><div class="mes_button mes_edit fa-solid fa-pencil "></div></div><div class="mes_edit_buttons"><div class="mes_edit_done menu_button  fa-solid fa-check"></div><div class="mes_edit_copy menu_button  fa-solid fa-copy"></div><div class="mes_edit_add_reasoning menu_button fa-solid fa-lightbulb"></div><div class="mes_edit_delete menu_button  fa-solid fa-trash-can"></div><div class="mes_edit_up menu_button  fa-solid fa-chevron-up "></div><div class="mes_edit_down menu_button  fa-solid fa-chevron-down"></div><div class="mes_edit_cancel menu_button  fa-solid fa-xmark"></div></div></div><details class="mes_reasoning_details"><summary class="mes_reasoning_summary flex-container"><div class="mes_reasoning_header_block flex-container"><div class="mes_reasoning_header flex-container"><span class="mes_reasoning_header_title">思考了一会</span><div class="mes_reasoning_arrow fa-solid fa-chevron-up"></div></div></div><div class="mes_reasoning_actions flex-container"><div class="mes_reasoning_edit_done menu_button edit_button fa-solid fa-check"></div><div class="mes_reasoning_delete menu_button edit_button fa-solid fa-trash-can"></div><div class="mes_reasoning_edit_cancel menu_button edit_button fa-solid fa-xmark"></div><div class="mes_reasoning_close_all mes_button fa-solid fa-minimize"></div><div class="mes_reasoning_copy mes_button fa-solid fa-copy"></div><div class="mes_reasoning_edit mes_button fa-solid fa-pencil"></div></div></summary><div class="mes_reasoning"></div></details><div class="mes_text"><p>为什么呀？你不会又把冰汽水往我脸上贴吧。</p></div><div class="mes_citations_wrapper"></div><div class="mes_media_wrapper"></div><div class="mes_file_wrapper"></div><div class="mes_bias"></div></div><div class="flex-container swipeRightBlock flexFlowColumn flexNoGap"><div class="swipe_right fa-solid fa-chevron-right"></div><div class="swipes-counter"></div></div></div>\r
<div class="mes" mesid="2" is_user="false" is_system="false"><div class="for_checkbox"></div><input type="checkbox" class="del_checkbox" inert="" autocomplete="off"><div class="mesAvatarWrapper"><div class="avatar"><img src="__AVATAR0__"></div><div class="mesIDDisplay">#2</div><div class="mes_timer"></div><div class="tokenCounterDisplay"></div></div><div class="swipe_left fa-solid fa-chevron-left"></div><div class="mes_block"><div class="ch_name flex-container justifySpaceBetween"><div class="flex-container flex1 alignitemscenter"><div class="flex-container alignItemsBaseline"><span class="name_text">江屿</span><i class="mes_ghost fa-solid fa-ghost"></i><small class="timestamp">20:18</small></div></div><div class="mes_buttons"><div class="mes_button extraMesButtonsHint fa-solid fa-ellipsis"></div><div class="extraMesButtons"><div class="mes_button mes_translate fa-solid fa-language"></div><div class="mes_button sd_message_gen fa-solid fa-paintbrush"></div><div class="mes_button sd_illustration_gen fa-solid fa-image"></div><div class="mes_button mes_narrate fa-solid fa-bullhorn"></div><div class="mes_button mes_prompt fa-solid fa-square-poll-horizontal " style="display: none;"></div><div class="mes_button mes_hide fa-solid fa-eye"></div><div class="mes_button mes_unhide fa-solid fa-eye-slash"></div><div class="mes_button mes_media_gallery fa-solid fa-photo-film"></div><div class="mes_button mes_media_list fa-solid fa-table-cells-large"></div><div class="mes_button mes_embed fa-solid fa-paperclip"></div><div class="mes_button mes_var_ops fa-solid fa-flask" style="display: none;"></div><div class="mes_button mes_swipe_picker fa-solid fa-bookmark" style="display: none;"></div><div class="mes_button mes_create_bookmark fa-regular fa-solid fa-flag-checkered"></div><div class="mes_button mes_create_branch fa-regular fa-code-branch"></div><div class="mes_button mes_split_chat fa-regular fa-scissors"></div><div class="mes_button mes_copy fa-solid fa-copy "></div></div><div class="mes_button mes_bookmark fa-solid fa-flag"></div><div class="mes_button mes_edit fa-solid fa-pencil "></div></div><div class="mes_edit_buttons"><div class="mes_edit_done menu_button  fa-solid fa-check"></div><div class="mes_edit_copy menu_button  fa-solid fa-copy"></div><div class="mes_edit_add_reasoning menu_button fa-solid fa-lightbulb"></div><div class="mes_edit_delete menu_button  fa-solid fa-trash-can"></div><div class="mes_edit_up menu_button  fa-solid fa-chevron-up "></div><div class="mes_edit_down menu_button  fa-solid fa-chevron-down"></div><div class="mes_edit_cancel menu_button  fa-solid fa-xmark"></div></div></div><details class="mes_reasoning_details"><summary class="mes_reasoning_summary flex-container"><div class="mes_reasoning_header_block flex-container"><div class="mes_reasoning_header flex-container"><span class="mes_reasoning_header_title">思考了一会</span><div class="mes_reasoning_arrow fa-solid fa-chevron-up"></div></div></div><div class="mes_reasoning_actions flex-container"><div class="mes_reasoning_edit_done menu_button edit_button fa-solid fa-check"></div><div class="mes_reasoning_delete menu_button edit_button fa-solid fa-trash-can"></div><div class="mes_reasoning_edit_cancel menu_button edit_button fa-solid fa-xmark"></div><div class="mes_reasoning_close_all mes_button fa-solid fa-minimize"></div><div class="mes_reasoning_copy mes_button fa-solid fa-copy"></div><div class="mes_reasoning_edit mes_button fa-solid fa-pencil"></div></div></summary><div class="mes_reasoning"></div></details><div class="mes_text"><p><em>他笑了，从背后伸出手，掌心躺着一枚小小的白色贝壳。</em></p><p><q>这次不捉弄你。听听看，里面有没有潮声？</q></p></div><div class="mes_citations_wrapper"></div><div class="mes_media_wrapper"></div><div class="mes_file_wrapper"></div><div class="mes_bias"></div></div><div class="flex-container swipeRightBlock flexFlowColumn flexNoGap"><div class="swipe_right fa-solid fa-chevron-right"></div><div class="swipes-counter"></div></div></div>\r
<div class="mes" mesid="3" is_user="true" is_system="false"><div class="for_checkbox"></div><input type="checkbox" class="del_checkbox" inert="" autocomplete="off"><div class="mesAvatarWrapper"><div class="avatar"><img src="__AVATAR1__"></div><div class="mesIDDisplay">#3</div><div class="mes_timer"></div><div class="tokenCounterDisplay"></div></div><div class="swipe_left fa-solid fa-chevron-left"></div><div class="mes_block"><div class="ch_name flex-container justifySpaceBetween"><div class="flex-container flex1 alignitemscenter"><div class="flex-container alignItemsBaseline"><span class="name_text">你</span><i class="mes_ghost fa-solid fa-ghost"></i><small class="timestamp">20:19</small></div></div><div class="mes_buttons"><div class="mes_button extraMesButtonsHint fa-solid fa-ellipsis"></div><div class="extraMesButtons"><div class="mes_button mes_translate fa-solid fa-language"></div><div class="mes_button sd_message_gen fa-solid fa-paintbrush"></div><div class="mes_button sd_illustration_gen fa-solid fa-image"></div><div class="mes_button mes_narrate fa-solid fa-bullhorn"></div><div class="mes_button mes_prompt fa-solid fa-square-poll-horizontal " style="display: none;"></div><div class="mes_button mes_hide fa-solid fa-eye"></div><div class="mes_button mes_unhide fa-solid fa-eye-slash"></div><div class="mes_button mes_media_gallery fa-solid fa-photo-film"></div><div class="mes_button mes_media_list fa-solid fa-table-cells-large"></div><div class="mes_button mes_embed fa-solid fa-paperclip"></div><div class="mes_button mes_var_ops fa-solid fa-flask" style="display: none;"></div><div class="mes_button mes_swipe_picker fa-solid fa-bookmark" style="display: none;"></div><div class="mes_button mes_create_bookmark fa-regular fa-solid fa-flag-checkered"></div><div class="mes_button mes_create_branch fa-regular fa-code-branch"></div><div class="mes_button mes_split_chat fa-regular fa-scissors"></div><div class="mes_button mes_copy fa-solid fa-copy "></div></div><div class="mes_button mes_bookmark fa-solid fa-flag"></div><div class="mes_button mes_edit fa-solid fa-pencil "></div></div><div class="mes_edit_buttons"><div class="mes_edit_done menu_button  fa-solid fa-check"></div><div class="mes_edit_copy menu_button  fa-solid fa-copy"></div><div class="mes_edit_add_reasoning menu_button fa-solid fa-lightbulb"></div><div class="mes_edit_delete menu_button  fa-solid fa-trash-can"></div><div class="mes_edit_up menu_button  fa-solid fa-chevron-up "></div><div class="mes_edit_down menu_button  fa-solid fa-chevron-down"></div><div class="mes_edit_cancel menu_button  fa-solid fa-xmark"></div></div></div><details class="mes_reasoning_details"><summary class="mes_reasoning_summary flex-container"><div class="mes_reasoning_header_block flex-container"><div class="mes_reasoning_header flex-container"><span class="mes_reasoning_header_title">思考了一会</span><div class="mes_reasoning_arrow fa-solid fa-chevron-up"></div></div></div><div class="mes_reasoning_actions flex-container"><div class="mes_reasoning_edit_done menu_button edit_button fa-solid fa-check"></div><div class="mes_reasoning_delete menu_button edit_button fa-solid fa-trash-can"></div><div class="mes_reasoning_edit_cancel menu_button edit_button fa-solid fa-xmark"></div><div class="mes_reasoning_close_all mes_button fa-solid fa-minimize"></div><div class="mes_reasoning_copy mes_button fa-solid fa-copy"></div><div class="mes_reasoning_edit mes_button fa-solid fa-pencil"></div></div></summary><div class="mes_reasoning"></div></details><div class="mes_text"><p>好像真的有。</p></div><div class="mes_citations_wrapper"></div><div class="mes_media_wrapper"></div><div class="mes_file_wrapper"></div><div class="mes_bias"></div></div><div class="flex-container swipeRightBlock flexFlowColumn flexNoGap"><div class="swipe_right fa-solid fa-chevron-right"></div><div class="swipes-counter"></div></div></div>\r
<div class="mes" mesid="4" is_user="false" is_system="false"><div class="for_checkbox"></div><input type="checkbox" class="del_checkbox" inert="" autocomplete="off"><div class="mesAvatarWrapper"><div class="avatar"><img src="__AVATAR0__"></div><div class="mesIDDisplay">#4</div><div class="mes_timer"></div><div class="tokenCounterDisplay"></div></div><div class="swipe_left fa-solid fa-chevron-left"></div><div class="mes_block"><div class="ch_name flex-container justifySpaceBetween"><div class="flex-container flex1 alignitemscenter"><div class="flex-container alignItemsBaseline"><span class="name_text">江屿</span><i class="mes_ghost fa-solid fa-ghost"></i><small class="timestamp">20:20</small></div></div><div class="mes_buttons"><div class="mes_button extraMesButtonsHint fa-solid fa-ellipsis"></div><div class="extraMesButtons"><div class="mes_button mes_translate fa-solid fa-language"></div><div class="mes_button sd_message_gen fa-solid fa-paintbrush"></div><div class="mes_button sd_illustration_gen fa-solid fa-image"></div><div class="mes_button mes_narrate fa-solid fa-bullhorn"></div><div class="mes_button mes_prompt fa-solid fa-square-poll-horizontal " style="display: none;"></div><div class="mes_button mes_hide fa-solid fa-eye"></div><div class="mes_button mes_unhide fa-solid fa-eye-slash"></div><div class="mes_button mes_media_gallery fa-solid fa-photo-film"></div><div class="mes_button mes_media_list fa-solid fa-table-cells-large"></div><div class="mes_button mes_embed fa-solid fa-paperclip"></div><div class="mes_button mes_var_ops fa-solid fa-flask" style="display: none;"></div><div class="mes_button mes_swipe_picker fa-solid fa-bookmark" style="display: none;"></div><div class="mes_button mes_create_bookmark fa-regular fa-solid fa-flag-checkered"></div><div class="mes_button mes_create_branch fa-regular fa-code-branch"></div><div class="mes_button mes_split_chat fa-regular fa-scissors"></div><div class="mes_button mes_copy fa-solid fa-copy "></div></div><div class="mes_button mes_bookmark fa-solid fa-flag"></div><div class="mes_button mes_edit fa-solid fa-pencil "></div></div><div class="mes_edit_buttons"><div class="mes_edit_done menu_button  fa-solid fa-check"></div><div class="mes_edit_copy menu_button  fa-solid fa-copy"></div><div class="mes_edit_add_reasoning menu_button fa-solid fa-lightbulb"></div><div class="mes_edit_delete menu_button  fa-solid fa-trash-can"></div><div class="mes_edit_up menu_button  fa-solid fa-chevron-up "></div><div class="mes_edit_down menu_button  fa-solid fa-chevron-down"></div><div class="mes_edit_cancel menu_button  fa-solid fa-xmark"></div></div></div><details class="mes_reasoning_details"><summary class="mes_reasoning_summary flex-container"><div class="mes_reasoning_header_block flex-container"><div class="mes_reasoning_header flex-container"><span class="mes_reasoning_header_title">思考了一会</span><div class="mes_reasoning_arrow fa-solid fa-chevron-up"></div></div></div><div class="mes_reasoning_actions flex-container"><div class="mes_reasoning_edit_done menu_button edit_button fa-solid fa-check"></div><div class="mes_reasoning_delete menu_button edit_button fa-solid fa-trash-can"></div><div class="mes_reasoning_edit_cancel menu_button edit_button fa-solid fa-xmark"></div><div class="mes_reasoning_close_all mes_button fa-solid fa-minimize"></div><div class="mes_reasoning_copy mes_button fa-solid fa-copy"></div><div class="mes_reasoning_edit mes_button fa-solid fa-pencil"></div></div></summary><div class="mes_reasoning"></div></details><div class="mes_text"><p><em>晚风吹过，纸袋轻轻响了一声。</em></p><p><q>那就把这片海也带回家吧。</q></p></div><div class="mes_citations_wrapper"></div><div class="mes_media_wrapper"></div><div class="mes_file_wrapper"></div><div class="mes_bias"></div></div><div class="flex-container swipeRightBlock flexFlowColumn flexNoGap"><div class="swipe_right fa-solid fa-chevron-right"></div><div class="swipes-counter"></div></div></div>\r
<div class="mes" mesid="5" is_user="true" is_system="false"><div class="for_checkbox"></div><input type="checkbox" class="del_checkbox" inert="" autocomplete="off"><div class="mesAvatarWrapper"><div class="avatar"><img src="__AVATAR1__"></div><div class="mesIDDisplay">#5</div><div class="mes_timer"></div><div class="tokenCounterDisplay"></div></div><div class="swipe_left fa-solid fa-chevron-left"></div><div class="mes_block"><div class="ch_name flex-container justifySpaceBetween"><div class="flex-container flex1 alignitemscenter"><div class="flex-container alignItemsBaseline"><span class="name_text">你</span><i class="mes_ghost fa-solid fa-ghost"></i><small class="timestamp">20:21</small></div></div><div class="mes_buttons"><div class="mes_button extraMesButtonsHint fa-solid fa-ellipsis"></div><div class="extraMesButtons"><div class="mes_button mes_translate fa-solid fa-language"></div><div class="mes_button sd_message_gen fa-solid fa-paintbrush"></div><div class="mes_button sd_illustration_gen fa-solid fa-image"></div><div class="mes_button mes_narrate fa-solid fa-bullhorn"></div><div class="mes_button mes_prompt fa-solid fa-square-poll-horizontal " style="display: none;"></div><div class="mes_button mes_hide fa-solid fa-eye"></div><div class="mes_button mes_unhide fa-solid fa-eye-slash"></div><div class="mes_button mes_media_gallery fa-solid fa-photo-film"></div><div class="mes_button mes_media_list fa-solid fa-table-cells-large"></div><div class="mes_button mes_embed fa-solid fa-paperclip"></div><div class="mes_button mes_var_ops fa-solid fa-flask" style="display: none;"></div><div class="mes_button mes_swipe_picker fa-solid fa-bookmark" style="display: none;"></div><div class="mes_button mes_create_bookmark fa-regular fa-solid fa-flag-checkered"></div><div class="mes_button mes_create_branch fa-regular fa-code-branch"></div><div class="mes_button mes_split_chat fa-regular fa-scissors"></div><div class="mes_button mes_copy fa-solid fa-copy "></div></div><div class="mes_button mes_bookmark fa-solid fa-flag"></div><div class="mes_button mes_edit fa-solid fa-pencil "></div></div><div class="mes_edit_buttons"><div class="mes_edit_done menu_button  fa-solid fa-check"></div><div class="mes_edit_copy menu_button  fa-solid fa-copy"></div><div class="mes_edit_add_reasoning menu_button fa-solid fa-lightbulb"></div><div class="mes_edit_delete menu_button  fa-solid fa-trash-can"></div><div class="mes_edit_up menu_button  fa-solid fa-chevron-up "></div><div class="mes_edit_down menu_button  fa-solid fa-chevron-down"></div><div class="mes_edit_cancel menu_button  fa-solid fa-xmark"></div></div></div><details class="mes_reasoning_details"><summary class="mes_reasoning_summary flex-container"><div class="mes_reasoning_header_block flex-container"><div class="mes_reasoning_header flex-container"><span class="mes_reasoning_header_title">思考了一会</span><div class="mes_reasoning_arrow fa-solid fa-chevron-up"></div></div></div><div class="mes_reasoning_actions flex-container"><div class="mes_reasoning_edit_done menu_button edit_button fa-solid fa-check"></div><div class="mes_reasoning_delete menu_button edit_button fa-solid fa-trash-can"></div><div class="mes_reasoning_edit_cancel menu_button edit_button fa-solid fa-xmark"></div><div class="mes_reasoning_close_all mes_button fa-solid fa-minimize"></div><div class="mes_reasoning_copy mes_button fa-solid fa-copy"></div><div class="mes_reasoning_edit mes_button fa-solid fa-pencil"></div></div></summary><div class="mes_reasoning"></div></details><div class="mes_text"><p>好呀。那你呢？</p></div><div class="mes_citations_wrapper"></div><div class="mes_media_wrapper"></div><div class="mes_file_wrapper"></div><div class="mes_bias"></div></div><div class="flex-container swipeRightBlock flexFlowColumn flexNoGap"><div class="swipe_right fa-solid fa-chevron-right"></div><div class="swipes-counter"></div></div></div>\r
<div class="mes" mesid="6" is_user="false" is_system="false"><div class="for_checkbox"></div><input type="checkbox" class="del_checkbox" inert="" autocomplete="off"><div class="mesAvatarWrapper"><div class="avatar"><img src="__AVATAR0__"></div><div class="mesIDDisplay">#6</div><div class="mes_timer"></div><div class="tokenCounterDisplay"></div></div><div class="swipe_left fa-solid fa-chevron-left"></div><div class="mes_block"><div class="ch_name flex-container justifySpaceBetween"><div class="flex-container flex1 alignitemscenter"><div class="flex-container alignItemsBaseline"><span class="name_text">江屿</span><i class="mes_ghost fa-solid fa-ghost"></i><small class="timestamp">20:22</small></div></div><div class="mes_buttons"><div class="mes_button extraMesButtonsHint fa-solid fa-ellipsis"></div><div class="extraMesButtons"><div class="mes_button mes_translate fa-solid fa-language"></div><div class="mes_button sd_message_gen fa-solid fa-paintbrush"></div><div class="mes_button sd_illustration_gen fa-solid fa-image"></div><div class="mes_button mes_narrate fa-solid fa-bullhorn"></div><div class="mes_button mes_prompt fa-solid fa-square-poll-horizontal " style="display: none;"></div><div class="mes_button mes_hide fa-solid fa-eye"></div><div class="mes_button mes_unhide fa-solid fa-eye-slash"></div><div class="mes_button mes_media_gallery fa-solid fa-photo-film"></div><div class="mes_button mes_media_list fa-solid fa-table-cells-large"></div><div class="mes_button mes_embed fa-solid fa-paperclip"></div><div class="mes_button mes_var_ops fa-solid fa-flask" style="display: none;"></div><div class="mes_button mes_swipe_picker fa-solid fa-bookmark" style="display: none;"></div><div class="mes_button mes_create_bookmark fa-regular fa-solid fa-flag-checkered"></div><div class="mes_button mes_create_branch fa-regular fa-code-branch"></div><div class="mes_button mes_split_chat fa-regular fa-scissors"></div><div class="mes_button mes_copy fa-solid fa-copy "></div></div><div class="mes_button mes_bookmark fa-solid fa-flag"></div><div class="mes_button mes_edit fa-solid fa-pencil "></div></div><div class="mes_edit_buttons"><div class="mes_edit_done menu_button  fa-solid fa-check"></div><div class="mes_edit_copy menu_button  fa-solid fa-copy"></div><div class="mes_edit_add_reasoning menu_button fa-solid fa-lightbulb"></div><div class="mes_edit_delete menu_button  fa-solid fa-trash-can"></div><div class="mes_edit_up menu_button  fa-solid fa-chevron-up "></div><div class="mes_edit_down menu_button  fa-solid fa-chevron-down"></div><div class="mes_edit_cancel menu_button  fa-solid fa-xmark"></div></div></div><details class="mes_reasoning_details"><summary class="mes_reasoning_summary flex-container"><div class="mes_reasoning_header_block flex-container"><div class="mes_reasoning_header flex-container"><span class="mes_reasoning_header_title">思考了一会</span><div class="mes_reasoning_arrow fa-solid fa-chevron-up"></div></div></div><div class="mes_reasoning_actions flex-container"><div class="mes_reasoning_edit_done menu_button edit_button fa-solid fa-check"></div><div class="mes_reasoning_delete menu_button edit_button fa-solid fa-trash-can"></div><div class="mes_reasoning_edit_cancel menu_button edit_button fa-solid fa-xmark"></div><div class="mes_reasoning_close_all mes_button fa-solid fa-minimize"></div><div class="mes_reasoning_copy mes_button fa-solid fa-copy"></div><div class="mes_reasoning_edit mes_button fa-solid fa-pencil"></div></div></summary><div class="mes_reasoning"></div></details><div class="mes_text"><p><em>远处的灯塔又亮了。</em></p><p><q>我的那一枚，等你下次来的时候给我。</q></p></div><div class="mes_citations_wrapper"></div><div class="mes_media_wrapper"></div><div class="mes_file_wrapper"></div><div class="mes_bias"></div></div><div class="flex-container swipeRightBlock flexFlowColumn flexNoGap"><div class="swipe_right fa-solid fa-chevron-right"></div><div class="swipes-counter"></div></div></div></div>\r
<div id="form_sheld">\r
<div id="current_chat_tools_panel" class="displayNone"><div class="flex-container flexWrap alignItemsCenter flexGap5"><input type="search" id="current_chat_tools_query" class="text_pole flex1" placeholder="搜索..." inert="" autocomplete="off">\r
<div id="current_chat_tools_prev" class="menu_button menu_button_icon chat_tools_button"><i class="fa-solid fa-chevron-up"></i><span>上一个匹配</span></div>\r
<div id="current_chat_tools_next" class="menu_button menu_button_icon chat_tools_button"><i class="fa-solid fa-chevron-down"></i><span>下一个匹配</span></div>\r
<div id="current_chat_tools_close" class="menu_button menu_button_icon chat_tools_button"><i class="fa-solid fa-xmark"></i><span>关闭</span></div></div><div class="flex-container flexWrap alignItemsCenter flexGap5 marginTop5">\r
<div id="current_chat_tools_select_all" class="menu_button menu_button_icon chat_tools_button"><i class="fa-solid fa-check-double"></i><span>全选</span></div>\r
<div id="current_chat_tools_select_invert" class="menu_button menu_button_icon chat_tools_button"><i class="fa-solid fa-shuffle"></i><span>反选</span></div>\r
<div id="current_chat_tools_select_clear" class="menu_button menu_button_icon chat_tools_button"><i class="fa-solid fa-eraser"></i><span>清空选择</span></div></div><div class="flex-container flexWrap alignItemsCenter flexGap5 marginTop5">\r
<div id="current_chat_tools_hide" class="menu_button menu_button_icon chat_tools_button"><i class="fa-solid fa-eye-slash"></i><span>隐藏消息</span></div>\r
<div id="current_chat_tools_unhide" class="menu_button menu_button_icon chat_tools_button"><i class="fa-solid fa-eye"></i><span>取消隐藏消息</span></div>\r
<div id="current_chat_tools_delete" class="menu_button menu_button_icon chat_tools_button"><i class="fa-solid fa-trash-can"></i><span>删除消息</span></div>\r
<div id="current_chat_tools_delete_mode" class="menu_button menu_button_icon chat_tools_button"><i class="fa-solid fa-list-check"></i><span>删除模式</span></div></div><div class="flex-container flexWrap alignItemsCenter flexGap5 marginTop5"><select id="current_chat_tools_insert_role" class="text_pole" inert=""><option>助手</option><option>用户</option><option>系统</option></select><input type="text" id="current_chat_tools_insert_text" class="text_pole flex1" placeholder="消息文本..." inert="" autocomplete="off"><input type="number" id="current_chat_tools_insert_at" class="text_pole" placeholder="插入到楼层 #" inert="" autocomplete="off">\r
<div id="current_chat_tools_insert_before" class="menu_button menu_button_icon chat_tools_button"><i class="fa-solid fa-arrow-up"></i><span>在上方插入</span></div>\r
<div id="current_chat_tools_insert_after" class="menu_button menu_button_icon chat_tools_button"><i class="fa-solid fa-arrow-down"></i><span>在下方插入</span></div></div>\r
<div id="current_chat_tools_status" class="text_muted marginTop5">输入关键词以搜索当前聊天消息。</div>\r
<div id="current_chat_tools_list" class="marginTop5"></div></div>\r
<div id="dialogue_del_mes">\r
<div id="dialogue_del_mes_ok" class="menu_button">删除</div>\r
<div id="dialogue_del_mes_cancel" class="menu_button">取消</div></div>\r
<div id="send_form" class="__INPUT__">\r
<div id="file_form" class="wide100p displayNone"><div class="file_attached"><i class="fa-solid fa-file-alt"></i><span class="file_name">File Name</span><span class="file_size">File Size</span><button id="file_form_reset" type="reset" class="menu_button" inert=""><i class="fa fa-times"></i></button></div></div>\r
<div id="nonQRFormItems">\r
<div id="leftSendForm" class="alignContentCenter">\r
<div id="options_button" class="fa-solid fa-bars interactable"></div><div id="extensionsMenuButton" class="fa-solid fa-wand-magic-sparkles interactable"></div></div><textarea id="send_textarea" class="mdHotkeys" placeholder="输入想发送的消息，或输入 /? 获取帮助" inert="" autocomplete="off"></textarea>\r
<div id="rightSendForm" class="alignContentCenter">\r
<div id="stscript_continue" class="stscript_btn stscript_continue"><i class="fa-solid fa-play"></i></div>\r
<div id="stscript_pause" class="stscript_btn stscript_pause"><i class="fa-solid fa-pause"></i></div>\r
<div id="stscript_stop" class="stscript_btn stscript_stop"><i class="fa-solid fa-stop"></i></div>\r
<div id="mes_stop" class="mes_stop"><i class="fa-solid fa-circle-stop"></i></div>\r
<div id="mes_impersonate" class="fa-solid fa-user-secret interactable displayNone"></div>\r
<div id="mes_continue" class="fa-fw fa-solid fa-arrow-right interactable displayNone"></div>\r
<div id="send_but" class="fa-solid fa-paper-plane interactable"></div></div></div></div></div></div>\r
</body>\r
`,e=`/* Local native preview only, derived from Luker 15a9c93e. AGPL-3.0; see NOTICE.md and LICENSE. */\r
\r
/* css/fontawesome.min.css */\r
/*!\r
 * Font Awesome Free 6.5.2 by @fontawesome - https://fontawesome.com\r
 * License - https://fontawesome.com/license/free (Icons: CC BY 4.0, Fonts: SIL OFL 1.1, Code: MIT License)\r
 * Copyright 2024 Fonticons, Inc.\r
 */\r
.fa{font-family:var(--fa-style-family,"StarPort Symbols");font-weight:var(--fa-style,900)}.fa,.fa-brands,.fa-classic,.fa-regular,.fa-sharp,.fa-solid,.fab,.far,.fas{-moz-osx-font-smoothing:grayscale;-webkit-font-smoothing:antialiased;display:var(--fa-display,inline-block);font-style:normal;font-variant:normal;line-height:1;text-rendering:auto}.fa-classic,.fa-regular,.fa-solid,.far,.fas{font-family:"StarPort Symbols"}.fa-brands,.fab{font-family:"Font Awesome 6 Brands"}.fa-1x{font-size:1em}.fa-2x{font-size:2em}.fa-3x{font-size:3em}.fa-4x{font-size:4em}.fa-5x{font-size:5em}.fa-6x{font-size:6em}.fa-7x{font-size:7em}.fa-8x{font-size:8em}.fa-9x{font-size:9em}.fa-10x{font-size:10em}.fa-2xs{font-size:.625em;line-height:.1em;vertical-align:.225em}.fa-xs{font-size:.75em;line-height:.08333em;vertical-align:.125em}.fa-sm{font-size:.875em;line-height:.07143em;vertical-align:.05357em}.fa-lg{font-size:1.25em;line-height:.05em;vertical-align:-.075em}.fa-xl{font-size:1.5em;line-height:.04167em;vertical-align:-.125em}.fa-2xl{font-size:2em;line-height:.03125em;vertical-align:-.1875em}.fa-fw{text-align:center;width:1.25em}.fa-ul{list-style-type:none;margin-left:var(--fa-li-margin,2.5em);padding-left:0}.fa-ul>li{position:relative}.fa-li{left:calc(var(--fa-li-width, 2em)*-1);position:absolute;text-align:center;width:var(--fa-li-width,2em);line-height:inherit}.fa-border{border-radius:var(--fa-border-radius,.1em);border:var(--fa-border-width,.08em) var(--fa-border-style,solid) var(--fa-border-color,#eee);padding:var(--fa-border-padding,.2em .25em .15em)}.fa-pull-left{float:left;margin-right:var(--fa-pull-margin,.3em)}.fa-pull-right{float:right;margin-left:var(--fa-pull-margin,.3em)}.fa-beat{-webkit-animation-name:fa-beat;animation-name:fa-beat;-webkit-animation-delay:var(--fa-animation-delay,0s);animation-delay:var(--fa-animation-delay,0s);-webkit-animation-direction:var(--fa-animation-direction,normal);animation-direction:var(--fa-animation-direction,normal);-webkit-animation-duration:var(--fa-animation-duration,1s);animation-duration:var(--fa-animation-duration,1s);-webkit-animation-iteration-count:var(--fa-animation-iteration-count,infinite);animation-iteration-count:var(--fa-animation-iteration-count,infinite);-webkit-animation-timing-function:var(--fa-animation-timing,ease-in-out);animation-timing-function:var(--fa-animation-timing,ease-in-out)}.fa-bounce{-webkit-animation-name:fa-bounce;animation-name:fa-bounce;-webkit-animation-delay:var(--fa-animation-delay,0s);animation-delay:var(--fa-animation-delay,0s);-webkit-animation-direction:var(--fa-animation-direction,normal);animation-direction:var(--fa-animation-direction,normal);-webkit-animation-duration:var(--fa-animation-duration,1s);animation-duration:var(--fa-animation-duration,1s);-webkit-animation-iteration-count:var(--fa-animation-iteration-count,infinite);animation-iteration-count:var(--fa-animation-iteration-count,infinite);-webkit-animation-timing-function:var(--fa-animation-timing,cubic-bezier(.28,.84,.42,1));animation-timing-function:var(--fa-animation-timing,cubic-bezier(.28,.84,.42,1))}.fa-fade{-webkit-animation-name:fa-fade;animation-name:fa-fade;-webkit-animation-iteration-count:var(--fa-animation-iteration-count,infinite);animation-iteration-count:var(--fa-animation-iteration-count,infinite);-webkit-animation-timing-function:var(--fa-animation-timing,cubic-bezier(.4,0,.6,1));animation-timing-function:var(--fa-animation-timing,cubic-bezier(.4,0,.6,1))}.fa-beat-fade,.fa-fade{-webkit-animation-delay:var(--fa-animation-delay,0s);animation-delay:var(--fa-animation-delay,0s);-webkit-animation-direction:var(--fa-animation-direction,normal);animation-direction:var(--fa-animation-direction,normal);-webkit-animation-duration:var(--fa-animation-duration,1s);animation-duration:var(--fa-animation-duration,1s)}.fa-beat-fade{-webkit-animation-name:fa-beat-fade;animation-name:fa-beat-fade;-webkit-animation-iteration-count:var(--fa-animation-iteration-count,infinite);animation-iteration-count:var(--fa-animation-iteration-count,infinite);-webkit-animation-timing-function:var(--fa-animation-timing,cubic-bezier(.4,0,.6,1));animation-timing-function:var(--fa-animation-timing,cubic-bezier(.4,0,.6,1))}.fa-flip{-webkit-animation-name:fa-flip;animation-name:fa-flip;-webkit-animation-delay:var(--fa-animation-delay,0s);animation-delay:var(--fa-animation-delay,0s);-webkit-animation-direction:var(--fa-animation-direction,normal);animation-direction:var(--fa-animation-direction,normal);-webkit-animation-duration:var(--fa-animation-duration,1s);animation-duration:var(--fa-animation-duration,1s);-webkit-animation-iteration-count:var(--fa-animation-iteration-count,infinite);animation-iteration-count:var(--fa-animation-iteration-count,infinite);-webkit-animation-timing-function:var(--fa-animation-timing,ease-in-out);animation-timing-function:var(--fa-animation-timing,ease-in-out)}.fa-shake{-webkit-animation-name:fa-shake;animation-name:fa-shake;-webkit-animation-duration:var(--fa-animation-duration,1s);animation-duration:var(--fa-animation-duration,1s);-webkit-animation-iteration-count:var(--fa-animation-iteration-count,infinite);animation-iteration-count:var(--fa-animation-iteration-count,infinite);-webkit-animation-timing-function:var(--fa-animation-timing,linear);animation-timing-function:var(--fa-animation-timing,linear)}.fa-shake,.fa-spin{-webkit-animation-delay:var(--fa-animation-delay,0s);animation-delay:var(--fa-animation-delay,0s);-webkit-animation-direction:var(--fa-animation-direction,normal);animation-direction:var(--fa-animation-direction,normal)}.fa-spin{-webkit-animation-name:fa-spin;animation-name:fa-spin;-webkit-animation-duration:var(--fa-animation-duration,2s);animation-duration:var(--fa-animation-duration,2s);-webkit-animation-iteration-count:var(--fa-animation-iteration-count,infinite);animation-iteration-count:var(--fa-animation-iteration-count,infinite);-webkit-animation-timing-function:var(--fa-animation-timing,linear);animation-timing-function:var(--fa-animation-timing,linear)}.fa-spin-reverse{--fa-animation-direction:reverse}.fa-pulse,.fa-spin-pulse{-webkit-animation-name:fa-spin;animation-name:fa-spin;-webkit-animation-direction:var(--fa-animation-direction,normal);animation-direction:var(--fa-animation-direction,normal);-webkit-animation-duration:var(--fa-animation-duration,1s);animation-duration:var(--fa-animation-duration,1s);-webkit-animation-iteration-count:var(--fa-animation-iteration-count,infinite);animation-iteration-count:var(--fa-animation-iteration-count,infinite);-webkit-animation-timing-function:var(--fa-animation-timing,steps(8));animation-timing-function:var(--fa-animation-timing,steps(8))}@media (prefers-reduced-motion:reduce){.fa-beat,.fa-beat-fade,.fa-bounce,.fa-fade,.fa-flip,.fa-pulse,.fa-shake,.fa-spin,.fa-spin-pulse{-webkit-animation-delay:-1ms;animation-delay:-1ms;-webkit-animation-duration:1ms;animation-duration:1ms;-webkit-animation-iteration-count:1;animation-iteration-count:1;-webkit-transition-delay:0s;transition-delay:0s;-webkit-transition-duration:0s;transition-duration:0s}}@-webkit-keyframes fa-beat{0%,90%{-webkit-transform:scale(1);transform:scale(1)}45%{-webkit-transform:scale(var(--fa-beat-scale,1.25));transform:scale(var(--fa-beat-scale,1.25))}}@keyframes fa-beat{0%,90%{-webkit-transform:scale(1);transform:scale(1)}45%{-webkit-transform:scale(var(--fa-beat-scale,1.25));transform:scale(var(--fa-beat-scale,1.25))}}@-webkit-keyframes fa-bounce{0%{-webkit-transform:scale(1) translateY(0);transform:scale(1) translateY(0)}10%{-webkit-transform:scale(var(--fa-bounce-start-scale-x,1.1),var(--fa-bounce-start-scale-y,.9)) translateY(0);transform:scale(var(--fa-bounce-start-scale-x,1.1),var(--fa-bounce-start-scale-y,.9)) translateY(0)}30%{-webkit-transform:scale(var(--fa-bounce-jump-scale-x,.9),var(--fa-bounce-jump-scale-y,1.1)) translateY(var(--fa-bounce-height,-.5em));transform:scale(var(--fa-bounce-jump-scale-x,.9),var(--fa-bounce-jump-scale-y,1.1)) translateY(var(--fa-bounce-height,-.5em))}50%{-webkit-transform:scale(var(--fa-bounce-land-scale-x,1.05),var(--fa-bounce-land-scale-y,.95)) translateY(0);transform:scale(var(--fa-bounce-land-scale-x,1.05),var(--fa-bounce-land-scale-y,.95)) translateY(0)}57%{-webkit-transform:scale(1) translateY(var(--fa-bounce-rebound,-.125em));transform:scale(1) translateY(var(--fa-bounce-rebound,-.125em))}64%{-webkit-transform:scale(1) translateY(0);transform:scale(1) translateY(0)}to{-webkit-transform:scale(1) translateY(0);transform:scale(1) translateY(0)}}@keyframes fa-bounce{0%{-webkit-transform:scale(1) translateY(0);transform:scale(1) translateY(0)}10%{-webkit-transform:scale(var(--fa-bounce-start-scale-x,1.1),var(--fa-bounce-start-scale-y,.9)) translateY(0);transform:scale(var(--fa-bounce-start-scale-x,1.1),var(--fa-bounce-start-scale-y,.9)) translateY(0)}30%{-webkit-transform:scale(var(--fa-bounce-jump-scale-x,.9),var(--fa-bounce-jump-scale-y,1.1)) translateY(var(--fa-bounce-height,-.5em));transform:scale(var(--fa-bounce-jump-scale-x,.9),var(--fa-bounce-jump-scale-y,1.1)) translateY(var(--fa-bounce-height,-.5em))}50%{-webkit-transform:scale(var(--fa-bounce-land-scale-x,1.05),var(--fa-bounce-land-scale-y,.95)) translateY(0);transform:scale(var(--fa-bounce-land-scale-x,1.05),var(--fa-bounce-land-scale-y,.95)) translateY(0)}57%{-webkit-transform:scale(1) translateY(var(--fa-bounce-rebound,-.125em));transform:scale(1) translateY(var(--fa-bounce-rebound,-.125em))}64%{-webkit-transform:scale(1) translateY(0);transform:scale(1) translateY(0)}to{-webkit-transform:scale(1) translateY(0);transform:scale(1) translateY(0)}}@-webkit-keyframes fa-fade{50%{opacity:var(--fa-fade-opacity,.4)}}@keyframes fa-fade{50%{opacity:var(--fa-fade-opacity,.4)}}@-webkit-keyframes fa-beat-fade{0%,to{opacity:var(--fa-beat-fade-opacity,.4);-webkit-transform:scale(1);transform:scale(1)}50%{opacity:1;-webkit-transform:scale(var(--fa-beat-fade-scale,1.125));transform:scale(var(--fa-beat-fade-scale,1.125))}}@keyframes fa-beat-fade{0%,to{opacity:var(--fa-beat-fade-opacity,.4);-webkit-transform:scale(1);transform:scale(1)}50%{opacity:1;-webkit-transform:scale(var(--fa-beat-fade-scale,1.125));transform:scale(var(--fa-beat-fade-scale,1.125))}}@-webkit-keyframes fa-flip{50%{-webkit-transform:rotate3d(var(--fa-flip-x,0),var(--fa-flip-y,1),var(--fa-flip-z,0),var(--fa-flip-angle,-180deg));transform:rotate3d(var(--fa-flip-x,0),var(--fa-flip-y,1),var(--fa-flip-z,0),var(--fa-flip-angle,-180deg))}}@keyframes fa-flip{50%{-webkit-transform:rotate3d(var(--fa-flip-x,0),var(--fa-flip-y,1),var(--fa-flip-z,0),var(--fa-flip-angle,-180deg));transform:rotate3d(var(--fa-flip-x,0),var(--fa-flip-y,1),var(--fa-flip-z,0),var(--fa-flip-angle,-180deg))}}@-webkit-keyframes fa-shake{0%{-webkit-transform:rotate(-15deg);transform:rotate(-15deg)}4%{-webkit-transform:rotate(15deg);transform:rotate(15deg)}8%,24%{-webkit-transform:rotate(-18deg);transform:rotate(-18deg)}12%,28%{-webkit-transform:rotate(18deg);transform:rotate(18deg)}16%{-webkit-transform:rotate(-22deg);transform:rotate(-22deg)}20%{-webkit-transform:rotate(22deg);transform:rotate(22deg)}32%{-webkit-transform:rotate(-12deg);transform:rotate(-12deg)}36%{-webkit-transform:rotate(12deg);transform:rotate(12deg)}40%,to{-webkit-transform:rotate(0deg);transform:rotate(0deg)}}@keyframes fa-shake{0%{-webkit-transform:rotate(-15deg);transform:rotate(-15deg)}4%{-webkit-transform:rotate(15deg);transform:rotate(15deg)}8%,24%{-webkit-transform:rotate(-18deg);transform:rotate(-18deg)}12%,28%{-webkit-transform:rotate(18deg);transform:rotate(18deg)}16%{-webkit-transform:rotate(-22deg);transform:rotate(-22deg)}20%{-webkit-transform:rotate(22deg);transform:rotate(22deg)}32%{-webkit-transform:rotate(-12deg);transform:rotate(-12deg)}36%{-webkit-transform:rotate(12deg);transform:rotate(12deg)}40%,to{-webkit-transform:rotate(0deg);transform:rotate(0deg)}}@-webkit-keyframes fa-spin{0%{-webkit-transform:rotate(0deg);transform:rotate(0deg)}to{-webkit-transform:rotate(1turn);transform:rotate(1turn)}}@keyframes fa-spin{0%{-webkit-transform:rotate(0deg);transform:rotate(0deg)}to{-webkit-transform:rotate(1turn);transform:rotate(1turn)}}.fa-rotate-90{-webkit-transform:rotate(90deg);transform:rotate(90deg)}.fa-rotate-180{-webkit-transform:rotate(180deg);transform:rotate(180deg)}.fa-rotate-270{-webkit-transform:rotate(270deg);transform:rotate(270deg)}.fa-flip-horizontal{-webkit-transform:scaleX(-1);transform:scaleX(-1)}.fa-flip-vertical{-webkit-transform:scaleY(-1);transform:scaleY(-1)}.fa-flip-both,.fa-flip-horizontal.fa-flip-vertical{-webkit-transform:scale(-1);transform:scale(-1)}.fa-rotate-by{-webkit-transform:rotate(var(--fa-rotate-angle,0));transform:rotate(var(--fa-rotate-angle,0))}.fa-stack{display:inline-block;height:2em;line-height:2em;position:relative;vertical-align:middle;width:2.5em}.fa-stack-1x,.fa-stack-2x{left:0;position:absolute;text-align:center;width:100%;z-index:var(--fa-stack-z-index,auto)}.fa-stack-1x{line-height:inherit}.fa-stack-2x{font-size:2em}.fa-inverse{color:var(--fa-inverse,#fff)}\r
\r
.fa-0:before{content:"\\30"}.fa-trash-alt:before,.fa-trash-can:before{content:"\\f2ed"}.fa-file-alt:before,.fa-file-lines:before,.fa-file-text:before{content:"\\f15c"}.fa-flag-checkered:before{content:"\\f11e"}.fa-pencil-alt:before,.fa-pencil:before{content:"\\f303"}.fa-cut:before,.fa-scissors:before{content:"\\f0c4"}.fa-bars:before,.fa-navicon:before{content:"\\f0c9"}.fa-film:before{content:"\\f008"}.fa-lightbulb:before{content:"\\f0eb"}.fa-circle-exclamation:before,.fa-exclamation-circle:before{content:"\\f06a"}.fa-chevron-circle-down:before,.fa-circle-chevron-down:before{content:"\\f13a"}.fa-flag:before{content:"\\f024"}.fa-ghost:before{content:"\\f6e2"}.fa-paint-brush:before,.fa-paintbrush:before{content:"\\f1fc"}.fa-lock:before{content:"\\f023"}.fa-edit:before,.fa-pen-to-square:before{content:"\\f044"}.fa-eye-slash:before{content:"\\f070"}.fa-chevron-up:before{content:"\\f077"}.fa-bookmark:before{content:"\\f02e"}.fa-bullhorn:before{content:"\\f0a1"}.fa-expand-arrows-alt:before,.fa-maximize:before{content:"\\f31e"}.fa-random:before,.fa-shuffle:before{content:"\\f074"}.fa-unlock:before{content:"\\f09c"}.fa-image:before{content:"\\f03e"}.fa-compress-arrows-alt:before,.fa-minimize:before{content:"\\f78c"}.fa-check-circle:before,.fa-circle-check:before{content:"\\f058"}.fa-circle-stop:before,.fa-stop-circle:before{content:"\\f28d"}.fa-arrow-right-to-file:before,.fa-file-import:before{content:"\\f56f"}.fa-pause:before{content:"\\f04c"}.fa-address-card:before,.fa-contact-card:before,.fa-vcard:before{content:"\\f2bb"}.fa-cloud-arrow-down:before,.fa-cloud-download-alt:before,.fa-cloud-download:before{content:"\\f0ed"}.fa-atlas:before,.fa-book-atlas:before{content:"\\f558"}.fa-language:before{content:"\\f1ab"}.fa-arrow-right:before{content:"\\f061"}.fa-poll-h:before,.fa-square-poll-horizontal:before{content:"\\f682"}.fa-circle-question:before,.fa-question-circle:before{content:"\\f059"}.fa-code-branch:before{content:"\\f126"}.fa-panorama:before{content:"\\e209"}.fa-eye:before{content:"\\f06e"}.fa-floppy-disk:before,.fa-save:before{content:"\\f0c7"}.fa-user-cog:before,.fa-user-gear:before{content:"\\f4fe"}.fa-trash:before{content:"\\f1f8"}.fa-cubes:before{content:"\\f1b3"}.fa-user-secret:before{content:"\\f21b"}.fa-table-cells-large:before,.fa-th-large:before{content:"\\f009"}.fa-paperclip:before{content:"\\f0c6"}.fa-circle-info:before,.fa-info-circle:before{content:"\\f05a"}.fa-check-double:before{content:"\\f560"}.fa-sliders-h:before,.fa-sliders:before{content:"\\f1de"}.fa-flask:before{content:"\\f0c3"}.fa-stop:before{content:"\\f04d"}.fa-ellipsis-h:before,.fa-ellipsis:before{content:"\\f141"}.fa-arrow-down:before{content:"\\f063"}.fa-eraser:before{content:"\\f12d"}.fa-chain:before,.fa-link:before{content:"\\f0c1"}.fa-play:before{content:"\\f04b"}.fa-font:before{content:"\\f031"}.fa-magnifying-glass:before,.fa-search:before{content:"\\f002"}.fa-chevron-down:before{content:"\\f078"}.fa-list-dots:before,.fa-list-ul:before{content:"\\f0ca"}.fa-ranking-star:before{content:"\\e561"}.fa-arrow-up:before{content:"\\f062"}.fa-list-check:before,.fa-tasks:before{content:"\\f0ae"}.fa-copy:before{content:"\\f0c5"}.fa-grip-horizontal:before,.fa-grip:before{content:"\\f58d"}.fa-add:before,.fa-plus:before{content:"\\2b"}.fa-close:before,.fa-multiply:before,.fa-remove:before,.fa-times:before,.fa-xmark:before{content:"\\f00d"}.fa-photo-film:before,.fa-photo-video:before{content:"\\f87c"}.fa-chevron-left:before{content:"\\f053"}.fa-chevron-right:before{content:"\\f054"}.fa-face-smile:before,.fa-smile:before{content:"\\f118"}.fa-clock-rotate-left:before,.fa-history:before{content:"\\f1da"}.fa-arrow-right-from-file:before,.fa-file-export:before{content:"\\f56e"}.fa-music:before{content:"\\f001"}.fa-plug-circle-exclamation:before{content:"\\e55d"}.fa-file-circle-plus:before{content:"\\e494"}.fa-user-plus:before{content:"\\f234"}.fa-check:before{content:"\\f00c"}.fa-exclamation-triangle:before,.fa-triangle-exclamation:before,.fa-warning:before{content:"\\f071"}.fa-paper-plane:before{content:"\\f1d8"}.fa-users-cog:before,.fa-users-gear:before{content:"\\f509"}\r
.fa-sr-only,.fa-sr-only-focusable:not(:focus),.sr-only,.sr-only-focusable:not(:focus){position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border-width:0}\r
\r
/* css/solid.min.css */\r
/*!\r
 * Font Awesome Free 6.5.2 by @fontawesome - https://fontawesome.com\r
 * License - https://fontawesome.com/license/free (Icons: CC BY 4.0, Fonts: SIL OFL 1.1, Code: MIT License)\r
 * Copyright 2024 Fonticons, Inc.\r
 */\r
:host,:root{--fa-style-family-classic:"StarPort Symbols";--fa-font-solid:normal 900 1em/1 "StarPort Symbols"}.fa-solid,.fas{font-weight:900}\r
\r
/* style.css */\r
@charset "UTF-8";\r
\r
\r
\r
\r
\r
\r
\r
\r
\r
\r
\r
\r
\r
\r
\r
\r
\r
\r
\r
\r
\r
\r
\r
:root {\r
    interpolate-size: allow-keywords;\r
    --doc-height: 100dvh;\r
    --transparent: rgba(0, 0, 0, 0);\r
\r
    --black30a: rgba(0, 0, 0, 0.3);\r
    --black50a: rgba(0, 0, 0, 0.5);\r
    --black60a: rgba(0, 0, 0, 0.6);\r
    --black70a: rgba(0, 0, 0, 0.7);\r
    --black90a: rgba(0, 0, 0, 0.9);\r
    --black100: rgba(0, 0, 0, 1);\r
\r
    --white20a: rgba(255, 255, 255, 0.2);\r
    --white30a: rgba(255, 255, 255, 0.3);\r
    --white50a: rgba(255, 255, 255, 0.5);\r
    --white60a: rgba(255, 255, 255, 0.6);\r
    --white70a: rgba(255, 255, 255, 0.7);\r
    --white100: rgba(255, 255, 255, 1);\r
\r
    --grey10: rgb(25, 25, 25);\r
    --grey30: rgb(75, 75, 75);\r
    --grey50: rgb(125, 125, 125);\r
    --grey5020a: rgba(125, 125, 125, 0.2);\r
    --grey5050a: rgba(125, 125, 125, 0.5);\r
    --grey70: rgb(175, 175, 175);\r
    --grey75: rgb(190, 190, 190);\r
\r
    --grey30a: rgba(50, 50, 50, 0.3);\r
    --grey7070a: rgba(175, 175, 175, 0.7);\r
\r
    --fullred: rgba(255, 0, 0, 1);\r
    --crimson70a: rgba(100, 0, 0, 0.7);\r
    --crimson-hover: rgba(150, 50, 50, 0.5);\r
    --okGreen70a: rgba(0, 100, 0, 0.7);\r
    --cobalt30a: rgba(100, 100, 255, 0.3);\r
    --greyCAIbg: rgb(36, 36, 37);\r
    --ivory: rgb(220, 220, 210);\r
    --golden: rgb(248, 211, 0);\r
    --warning: rgba(255, 0, 0, 0.9);\r
    --active: rgb(88, 182, 0);\r
    --preferred: rgb(244, 67, 54);\r
\r
    --interactable-outline-color: var(--white100);\r
    --interactable-outline-color-faint: var(--white20a);\r
\r
    --reasoning-body-color: var(--SmartThemeEmColor);\r
    --reasoning-em-color: color-mix(in srgb, var(--SmartThemeEmColor) 67%, var(--SmartThemeBlurTintColor) 33%);\r
    --reasoning-saturation: 0.5;\r
\r
\r
\r
    --SmartThemeBodyColor: rgb(220, 220, 210);\r
    --SmartThemeEmColor: rgb(145, 145, 145);\r
    --SmartThemeUnderlineColor: rgb(188, 231, 207);\r
    --SmartThemeQuoteColor: rgb(225, 138, 36);\r
\r
    --SmartThemeBlurTintColor: rgba(23, 23, 23, 1);\r
    --SmartThemeChatTintColor: rgba(23, 23, 23, 1);\r
    --SmartThemeUserMesBlurTintColor: rgba(0, 0, 0, 0.3);\r
    --SmartThemeBotMesBlurTintColor: rgba(60, 60, 60, 0.3);\r
    --SmartThemeBlurStrength: calc(var(--blurStrength) * 1px);\r
    --SmartThemeBackdropFilter: blur(var(--SmartThemeBlurStrength));\r
    --SmartThemeBackdropFilter2x: blur(calc(var(--SmartThemeBlurStrength) * 2));\r
    --SmartThemeShadowColor: rgba(0, 0, 0, 0.5);\r
    --SmartThemeBorderColor: rgba(0, 0, 0, 0.5);\r
    --SmartThemeCheckboxBgColorR: 220;\r
    --SmartThemeCheckboxBgColorG: 220;\r
    --SmartThemeCheckboxBgColorB: 210;\r
    --SmartThemeCheckboxTickColorValue: calc(((((var(--SmartThemeCheckboxBgColorR) * 299) + (var(--SmartThemeCheckboxBgColorG) * 587) + (var(--SmartThemeCheckboxBgColorB) * 114)) / 1000) - 128) * -1000);\r
    --SmartThemeCheckboxTickColor: rgb(var(--SmartThemeCheckboxTickColorValue),\r
            var(--SmartThemeCheckboxTickColorValue),\r
            var(--SmartThemeCheckboxTickColorValue));\r
\r
\r
    --sheldWidth: 50vw;\r
\r
\r
    --fontScale: 1;\r
    --mainFontSize: calc(var(--fontScale) * 15px);\r
    --mainFontFamily: "Noto Sans", sans-serif;\r
    --monoFontFamily: 'Noto Sans Mono', 'Courier New', Consolas, monospace;\r
\r
\r
    --blurStrength: 10;\r
\r
\r
    --shadowWidth: 2;\r
\r
\r
    --bottomFormBlockPadding: calc(var(--mainFontSize) / 2.5);\r
    --bottomFormIconSize: calc(var(--mainFontSize) * 1.9);\r
    --bottomFormBlockSize: calc(var(--bottomFormIconSize) + var(--bottomFormBlockPadding));\r
\r
\r
    --topBarIconSize: calc(var(--mainFontSize) * 2);\r
    --topBarBlockSize: calc(var(--topBarIconSize) + var(--topBarBlockPadding));\r
    --topBarBlockPadding: calc(var(--mainFontSize) / 3);\r
\r
\r
    --tool-cool-color-picker-btn-bg: transparent;\r
    --tool-cool-color-picker-btn-border-color: transparent;\r
\r
    --mes-right-spacing: 30px;\r
\r
    --avatar-base-height: 50px;\r
    --avatar-base-width: 50px;\r
    --avatar-base-border-radius: 2px;\r
    --avatar-base-border-radius-round: 50%;\r
    --avatar-base-border-radius-rounded: 10px;\r
    --inline-avatar-small-factor: 0.6;\r
\r
    --animation-duration: 125ms;\r
    --animation-duration-2x: calc(var(--animation-duration) * 2);\r
    --animation-duration-3x: calc(var(--animation-duration) * 3);\r
    --animation-duration-slow: var(--animation-duration-3x);\r
}\r
\r
* {\r
    box-sizing: border-box;\r
    -webkit-font-smoothing: antialiased;\r
    -webkit-tap-highlight-color: transparent;\r
    -moz-osx-font-smoothing: grayscale;\r
    text-shadow: 0px 0px calc(var(--shadowWidth) * 1px) var(--SmartThemeShadowColor);\r
}\r
\r
html {\r
\r
    -webkit-transform: translateZ(0);\r
    -webkit-backface-visibility: hidden;\r
    -webkit-perspective: 1000;\r
\r
    overflow: hidden;\r
    overflow: clip;\r
}\r
\r
body {\r
    margin: 0;\r
    padding: 0;\r
    width: 100%;\r
\r
    height: 100vh;\r
    height: 100dvh;\r
    height: var(--doc-height);\r
    background-color: var(--SmartThemeBlurTintColor);\r
    background-repeat: no-repeat;\r
    background-attachment: fixed;\r
    background-size: cover;\r
    font-family: var(--mainFontFamily);\r
    font-size: var(--mainFontSize);\r
    color: var(--SmartThemeBodyColor);\r
    overflow: hidden;\r
    color-scheme: only light;\r
}\r
\r
::-webkit-scrollbar {\r
    width: 0.7rem;\r
    scrollbar-gutter: stable;\r
}\r
\r
::-webkit-scrollbar-track {\r
    cursor: default;\r
}\r
\r
::-webkit-scrollbar-track:hover {\r
\r
    background-color: rgba(126, 126, 126, 0.2);\r
}\r
\r
::-webkit-scrollbar-thumb {\r
    cursor: grab;\r
}\r
\r
::-webkit-scrollbar-thumb:active {\r
    cursor: grabbing;\r
}\r
\r
.scrollY {\r
    overflow-y: auto !important;\r
}\r
\r
::-webkit-scrollbar-thumb:vertical {\r
    background-color: var(--grey7070a);\r
    box-shadow: inset 0 0 0 1px var(--black50a);\r
    border-radius: 10px;\r
    background-clip: content-box;\r
    border: 2px solid transparent;\r
    min-height: 40px;\r
}\r
\r
body.movingUI ::-webkit-scrollbar-thumb:vertical {\r
    border-top: 20px solid transparent;\r
}\r
\r
::-webkit-scrollbar-thumb:horizontal {\r
    background-color: var(--grey7070a);\r
    box-shadow: inset 0 0 0 1px var(--black50a);\r
    border-radius: 10px;\r
    background-clip: content-box;\r
    border: 2px solid transparent;\r
    min-width: 40px;\r
}\r
\r
::-webkit-scrollbar-corner {\r
    background-color: transparent;\r
}\r
\r
table.responsiveTable {\r
    width: 100%;\r
    margin: 10px 0;\r
}\r
\r
.responsiveTable tr {\r
    display: flex;\r
}\r
\r
.responsiveTable,\r
.responsiveTable th,\r
.responsiveTable td {\r
    flex: 1;\r
    border: 1px solid;\r
    border-collapse: collapse;\r
    word-break: break-all;\r
    padding: 5px;\r
}\r
\r
.hidden,\r
.hiddenByScroll {\r
    visibility: hidden !important;\r
}\r
\r
.animated {\r
    -webkit-animation-duration: var(--animation-duration, 3s) !important;\r
    animation-duration: var(--animation-duration, 3s) !important;\r
    -webkit-animation-fill-mode: both !important;\r
    animation-fill-mode: both !important;\r
    box-shadow: inset 0 0 5px var(--SmartThemeQuoteColor);\r
}\r
\r
.flash {\r
    animation-name: flash;\r
}\r
\r
.has_hover_label .label_icon {\r
    transition: opacity var(--animation-duration) ease, max-width var(--animation-duration) ease;\r
}\r
\r
.has_hover_label .label {\r
    transition: opacity var(--animation-duration-slow) ease, max-width var(--animation-duration-slow) ease;\r
\r
    margin-left: -5px;\r
}\r
\r
.has_hover_label .label_icon,\r
.has_hover_label .label {\r
    transition-delay: var(--animation-duration-slow);\r
}\r
\r
.has_hover_label.fast .label_icon,\r
.has_hover_label.fast .label {\r
    transition-delay: var(--animation-duration);\r
}\r
\r
.has_hover_label .label_icon,\r
.has_hover_label:hover .label {\r
    opacity: 1;\r
    max-width: 100px;\r
}\r
\r
.has_hover_label:hover .label_icon,\r
.has_hover_label .label {\r
    opacity: 0;\r
    max-width: 0;\r
    overflow: hidden;\r
}\r
\r
\r
\r
.interactable {\r
    border-radius: 5px;\r
}\r
\r
\r
.interactable:focus-visible {\r
    outline: 1px solid var(--interactable-outline-color);\r
}\r
\r
\r
.tag.interactable:focus-visible {\r
    outline-offset: -1px;\r
}\r
\r
\r
select:focus-visible,\r
input:focus-visible,\r
textarea:focus-visible {\r
    outline: 1px solid var(--interactable-outline-color-faint);\r
}\r
\r
input[type='checkbox']:focus-visible {\r
    outline: 1px solid var(--interactable-outline-color);\r
}\r
\r
\r
.dragover {\r
    filter: brightness(1.1) saturate(1.0);\r
    outline: 3px dashed var(--SmartThemeBorderColor);\r
    animation: pulse var(--animation-duration-3x) infinite alternate;\r
}\r
\r
.dragover.no_animation {\r
    animation: none;\r
}\r
\r
.tokenItemizingSubclass {\r
    font-size: calc(var(--mainFontSize) * 0.8);\r
    color: var(--SmartThemeEmColor);\r
}\r
\r
.tokenItemizingMaintext {\r
    font-size: calc(var(--mainFontSize) * 0.8);\r
}\r
\r
.tokenGraph {\r
    border-radius: 10px;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    max-height: 100%;\r
    overflow: hidden;\r
}\r
\r
.fa-solid::before,\r
.fa-regular::before {\r
    vertical-align: middle;\r
    text-align: center;\r
}\r
\r
.fa-lock.right_menu_button,\r
.fa-unlock.right_menu_button {\r
    padding: 2px 4px;\r
}\r
\r
.text_muted {\r
    font-size: calc(var(--mainFontSize) - 0.2em);\r
    color: var(--SmartThemeBodyColor);\r
    opacity: 0.7;\r
}\r
\r
.mes[is_system="true"][ch_name="Luker System"] .mes_text br,\r
.mes[is_system="true"][ch_name="SillyTavern System"] .mes_text br {\r
    display: none;\r
}\r
\r
.mes[is_system="true"] .avatar {\r
    opacity: 0.9;\r
    filter: grayscale(25%);\r
}\r
\r
.mes_text table,\r
.mes_reasoning table {\r
    border-spacing: 0;\r
    border-collapse: collapse;\r
    margin-bottom: 10px;\r
}\r
\r
.mes_text td,\r
.mes_text th,\r
.mes_reasoning td,\r
.mes_reasoning th {\r
    border: 1px solid;\r
    border-collapse: collapse;\r
    padding: 0.25em;\r
}\r
\r
.mes_text p,\r
.mes_reasoning p {\r
    margin-top: 0;\r
    margin-bottom: 10px;\r
}\r
\r
.mes_text p:last-child,\r
.mes_reasoning p:last-child {\r
    margin-bottom: 0;\r
}\r
\r
.mes_text li tt,\r
.mes_reasoning li tt {\r
    display: inline-block;\r
}\r
\r
.mes_text ol,\r
.mes_text ul,\r
.mes_reasoning ol,\r
.mes_reasoning ul {\r
    margin-top: 5px;\r
    margin-bottom: 5px;\r
}\r
\r
.mes_text br,\r
.mes_bias br,\r
.mes_reasoning br {\r
    content: ' ';\r
}\r
\r
.mes_bias {\r
    display: block;\r
    font-size: calc(var(--mainFontSize) - 0.1rem);\r
    font-weight: 500;\r
    color: var(--SmartThemeQuoteColor);\r
}\r
\r
.mes_reasoning {\r
    display: block;\r
    border-left: 2px solid var(--reasoning-body-color);\r
    border-radius: 2px;\r
    padding: 5px;\r
    padding-left: 14px;\r
    margin-bottom: 0.5em;\r
    overflow-y: auto;\r
    color: hsl(from var(--reasoning-body-color) h calc(s * var(--reasoning-saturation)) l);\r
}\r
\r
.mes_reasoning_details {\r
    margin-right: var(--mes-right-spacing);\r
}\r
\r
.mes_reasoning_details .mes_reasoning_summary {\r
    list-style: none;\r
    margin-right: calc(var(--mes-right-spacing) * -1);\r
}\r
\r
.mes_reasoning_details summary::-webkit-details-marker {\r
    display: none;\r
}\r
\r
.mes_reasoning *:last-child {\r
    margin-bottom: 0;\r
}\r
\r
.mes_reasoning_header_block {\r
    flex-grow: 1;\r
}\r
\r
.mes_reasoning_header {\r
    cursor: pointer;\r
    position: relative;\r
    user-select: none;\r
    margin: 0.5em 2px;\r
    padding: 7px 14px;\r
    padding-right: calc(0.7em + 14px);\r
    border-radius: 5px;\r
    background-color: var(--grey30);\r
    font-size: calc(var(--mainFontSize) * 0.9);\r
    align-items: baseline;\r
}\r
\r
.mes_reasoning_details:not([data-has-content="true"]) .mes_reasoning_header {\r
    cursor: default;\r
}\r
\r
\r
.mes_reasoning_header>.icon-svg {\r
    display: none;\r
}\r
\r
@supports not selector(:has(*)) {\r
    .mes_reasoning_details {\r
        display: none !important;\r
    }\r
}\r
\r
.mes_bias:empty,\r
.mes:not(.reasoning) .mes_reasoning_details,\r
.mes_reasoning_details:not([open]) .mes_reasoning_actions,\r
.mes_reasoning_details:has(.reasoning_edit_textarea) .mes_reasoning,\r
.mes_reasoning_details:has(.reasoning_edit_textarea) .mes_reasoning_header,\r
.mes_reasoning_details:has(.reasoning_edit_textarea) .mes_reasoning_actions .mes_button:not(.edit_button),\r
.mes_reasoning_details:not(:has(.reasoning_edit_textarea)) .mes_reasoning_actions .edit_button,\r
.mes_block:has(.edit_textarea):has(.reasoning_edit_textarea) .mes_reasoning_actions,\r
.mes.reasoning:has(.mes_reasoning_details[data-has-content="true"]) .mes_edit_add_reasoning,\r
.mes:has(.mes_reasoning_details .reasoning_edit_textarea) .mes_edit_add_reasoning,\r
.mes_reasoning_details:not([data-has-content="true"]) .mes_reasoning_arrow,\r
.mes_reasoning_details:not([data-has-content="true"]) .mes_reasoning,\r
.mes_reasoning_details:not([data-has-content="true"]) .mes_reasoning_copy {\r
    display: none;\r
}\r
\r
.mes[data-reasoning-state="hidden"] .mes_edit_add_reasoning {\r
    background-color: color-mix(in srgb, var(--SmartThemeQuoteColor) 33%, var(--SmartThemeBlurTintColor) 66%);\r
}\r
\r
\r
#chat:not([data-show-hidden-reasoning="true"]) .mes_reasoning_details:not([data-has-content="true"]):not(:has(.reasoning_edit_textarea)) {\r
    display: none;\r
}\r
\r
.mes_reasoning_details .mes_reasoning_arrow {\r
    position: absolute;\r
    top: 50%;\r
    right: 7px;\r
    transform: translateY(-50%);\r
    font-size: calc(var(--mainFontSize) * 0.7);\r
    width: calc(var(--mainFontSize) * 0.7);\r
    height: calc(var(--mainFontSize) * 0.7);\r
}\r
\r
.mes_reasoning_details:not([open]) .mes_reasoning_arrow {\r
    transform: translateY(-50%) rotate(180deg);\r
}\r
\r
.mes_reasoning_summary>span {\r
    margin-left: 0.5em;\r
}\r
\r
.mes_text i,\r
.mes_text em {\r
    color: var(--SmartThemeEmColor);\r
}\r
\r
.mes_reasoning i,\r
.mes_reasoning em {\r
    color: hsl(from var(--reasoning-em-color) h calc(s * var(--reasoning-saturation)) l);\r
}\r
\r
.mes_text q i,\r
.mes_text q em {\r
    color: inherit;\r
}\r
\r
.mes_reasoning q i,\r
.mes_reasoning q em {\r
    color: hsl(from var(--SmartThemeQuoteColor) h calc(s * var(--reasoning-saturation)) l);\r
}\r
\r
.mes_text u {\r
    color: var(--SmartThemeUnderlineColor);\r
}\r
\r
.mes_reasoning u {\r
    color: hsl(from var(--SmartThemeUnderlineColor) h calc(s * var(--reasoning-saturation)) l);\r
}\r
\r
.mes_text q {\r
    color: var(--SmartThemeQuoteColor);\r
}\r
\r
.mes_reasoning q {\r
    color: hsl(from var(--SmartThemeQuoteColor) h calc(s * var(--reasoning-saturation)) l);\r
}\r
\r
.mes_text font[color] em,\r
.mes_text font[color] i,\r
.mes_text font[color] u,\r
.mes_text font[color] q,\r
.mes_reasoning font[color] em,\r
.mes_reasoning font[color] i,\r
.mes_reasoning font[color] u,\r
.mes_reasoning font[color] q {\r
    color: inherit;\r
}\r
\r
.mes_text rp {\r
    display: block;\r
}\r
\r
.mes_text blockquote,\r
.mes_reasoning blockquote {\r
    border-left: 3px solid var(--SmartThemeQuoteColor);\r
    padding-left: 10px;\r
    background-color: var(--black30a);\r
    margin: 0;\r
}\r
\r
.mes_text strong em,\r
.mes_text strong,\r
.mes_text h2,\r
.mes_text h1,\r
.mes_reasoning strong em,\r
.mes_reasoning strong,\r
.mes_reasoning h2,\r
.mes_reasoning h1 {\r
    font-weight: bold;\r
}\r
\r
.mes_text pre code,\r
.mes_reasoning pre code {\r
    position: relative;\r
    display: block;\r
    overflow-x: auto;\r
    padding: 1em;\r
}\r
\r
.mes_text img:not(.mes_img),\r
.mes_reasoning img:not(.mes_img) {\r
    max-width: 100%;\r
    max-height: var(--doc-height);\r
}\r
\r
.mes_reasoning_details[data-state="thinking"] .mes_reasoning .text_segment,\r
.mes_text .text_segment {\r
    animation-name: fade-in;\r
    animation-timing-function: ease-in-out;\r
\r
    animation-duration: 300ms;\r
}\r
\r
.mes .mes_timer,\r
.mes .mesIDDisplay,\r
.mes .tokenCounterDisplay {\r
    cursor: default;\r
    opacity: 0.7;\r
    font-size: calc(var(--mainFontSize) * 0.9);\r
    font-weight: 600;\r
    text-align: center;\r
}\r
\r
.mes_translate,\r
.sd_message_gen,\r
.sd_illustration_gen,\r
.mes_ghost,\r
.mes_narrate {\r
    display: none;\r
}\r
\r
.mes[is_system="true"] .mes_hide {\r
    display: none;\r
}\r
\r
.mes[is_system="false"] .mes_unhide {\r
    display: none;\r
}\r
\r
.mes[is_system="true"] .mes_ghost {\r
    display: flex;\r
}\r
\r
.mes .mes_media_gallery,\r
.mes .mes_media_list {\r
    display: none;\r
}\r
\r
.mes[data-media-display="gallery"] .mes_media_gallery,\r
.mes[data-media-display="list"] .mes_media_list {\r
    display: flex;\r
}\r
\r
small {\r
    color: var(--SmartThemeBodyColor);\r
    opacity: 0.7;\r
}\r
\r
.mes.smallSysMes {\r
    padding: 5px !important;\r
    font-size: calc(var(--mainFontSize)* 0.9);\r
    text-align: center;\r
}\r
\r
.mes.smallSysMes pre {\r
    text-align: initial;\r
    word-break: break-all;\r
    margin-top: 5px;\r
}\r
\r
.mes.smallSysMes summary {\r
    cursor: pointer;\r
}\r
\r
.mes.smallSysMes .mes_text p:last-child {\r
    margin: 0;\r
}\r
\r
.mes.smallSysMes .mes_text {\r
    padding: 0 !important;\r
    text-align: center;\r
}\r
\r
.mes.smallSysMes .mes_block {\r
    margin-right: unset !important;\r
}\r
\r
.mes.smallSysMes:not(:has(.edit_textarea)) .ch_name {\r
    display: none;\r
}\r
\r
.mes.smallSysMes .mesAvatarWrapper {\r
    display: none;\r
    height: unset;\r
    min-height: unset;\r
}\r
\r
code {\r
    font-family: var(--monoFontFamily);\r
    white-space: pre-wrap;\r
\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 5px;\r
    background-color: var(--black70a);\r
    padding: 0 3px;\r
\r
    line-height: var(--mainFontSize);\r
    color: var(--white70a);\r
}\r
\r
kbd {\r
    display: inline-block;\r
    padding: 2px 4px;\r
    font-family: var(--monoFontFamily);\r
    white-space: nowrap;\r
\r
    background-color: rgba(255, 255, 255, 0.9);\r
    color: #333;\r
    border: 1px solid #b4b4b4;\r
    border-radius: 3px;\r
    box-shadow: 0 1px 1px rgba(0, 0, 0, 0.2), 0 2px 0 0 rgba(255, 255, 255, 0.7) inset;\r
    font-size: 90%;\r
    line-height: 1;\r
}\r
\r
samp {\r
    display: block;\r
    font-family: var(--monoFontFamily);\r
    white-space: pre-wrap;\r
    text-align: start;\r
    justify-content: left;\r
}\r
\r
hr {\r
    background-image: linear-gradient(90deg, var(--transparent), var(--SmartThemeBodyColor), var(--transparent));\r
    margin: 5px 0;\r
    height: 1px;\r
    min-height: 1px;\r
    border: 0;\r
    opacity: 0.2;\r
}\r
\r
#version_display {\r
    padding: 5px;\r
    opacity: 0.8;\r
}\r
\r
\r
\r
#top-bar {\r
    width: var(--sheldWidth);\r
    margin: 0 auto;\r
    left: 0;\r
    right: 0;\r
    display: inline-block;\r
    height: var(--bottomFormBlockSize);\r
    position: absolute;\r
\r
    box-shadow: 0 2px 20px 0 var(--black70a);\r
    backdrop-filter: var(--SmartThemeBackdropFilter);\r
    background-color: var(--SmartThemeBlurTintColor);\r
    -webkit-backdrop-filter: var(--SmartThemeBackdropFilter);\r
    z-index: 3005;\r
}\r
\r
#sheld {\r
    display: flex;\r
    flex-direction: column;\r
\r
    height: calc(var(--doc-height) - var(--topBarBlockSize) - 1px);\r
    max-height: calc(var(--doc-height) - var(--topBarBlockSize) - 1px);\r
    overflow-x: hidden;\r
\r
    position: absolute;\r
    left: calc((100vw - var(--sheldWidth))/2);\r
    left: calc((100dvw - var(--sheldWidth))/2);\r
    top: var(--topBarBlockSize);\r
    margin: 0 auto;\r
    left: 0;\r
    right: 0;\r
    z-index: 30;\r
    min-height: 100px;\r
    min-width: 100px;\r
    width: var(--sheldWidth);\r
}\r
\r
.drag-grabber {\r
    position: absolute;\r
\r
    margin: 0px 5px;\r
    color: var(--SmartThemeBodyColor);\r
    z-index: 2000;\r
    text-align: center;\r
\r
    vertical-align: middle;\r
    right: 0px;\r
    top: 0px;\r
    opacity: 0.5;\r
    cursor: grab;\r
\r
    cursor: -moz-grab;\r
    cursor: -webkit-grab;\r
    display: none;\r
    filter: drop-shadow(0px 0px 0px black);\r
    transition: all var(--animation-duration-2x);\r
    font-size: calc(var(--mainFontSize)*1.3);\r
}\r
\r
.drag-grabber:hover {\r
    opacity: 1;\r
}\r
\r
body .panelControlBar {\r
    position: absolute;\r
    right: 5px;\r
    top: 5px;\r
    z-index: 2000;\r
    min-width: 55px;\r
    justify-content: flex-end;\r
    gap: 0px;\r
    transition: all var(--animation-duration-2x);\r
}\r
\r
.zoomed_avatar .panelControlBar {\r
    opacity: 0;\r
}\r
\r
.zoomed_avatar:hover .panelControlBar {\r
    opacity: 1;\r
}\r
\r
.panelControlBar .drag-grabber {\r
    position: unset;\r
}\r
\r
#sheldheader:active {\r
    cursor: grabbing;\r
    cursor: -moz-grabbing;\r
    cursor: -webkit-grabbing;\r
}\r
\r
.pull-tab {\r
    height: 10px;\r
    width: 10px;\r
    background-color: var(--SmartThemeEmColor);\r
    position: absolute;\r
    bottom: 0px;\r
    right: 0px;\r
    pointer-events: none;\r
    z-index: 2001;\r
}\r
\r
#chat {\r
    max-height: calc(var(--doc-height) - calc(var(--topBarBlockSize) + var(--bottomFormBlockSize)));\r
    overflow-x: hidden;\r
    padding-bottom: 0;\r
    overflow-y: scroll;\r
    display: flex;\r
    bottom: 10px;\r
\r
    backdrop-filter: var(--SmartThemeBackdropFilter);\r
    background-color: var(--SmartThemeChatTintColor);\r
    -webkit-backdrop-filter: var(--SmartThemeBackdropFilter);\r
    text-shadow: 0px 0px calc(var(--shadowWidth) * 1px) var(--SmartThemeShadowColor);\r
    flex-direction: column;\r
    z-index: 30;\r
    flex-grow: 1;\r
}\r
\r
#form_sheld {\r
    white-space: nowrap;\r
    width: 100%;\r
    margin: 1px auto 0 auto;\r
    z-index: 30;\r
}\r
\r
#current_chat_tools_panel {\r
    display: flex;\r
    flex-direction: column;\r
    gap: 2px;\r
    margin-bottom: 1px;\r
    padding: 8px;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 10px 10px 0 0;\r
    background-color: var(--SmartThemeBlurTintColor);\r
    backdrop-filter: var(--SmartThemeBackdropFilter);\r
    white-space: normal;\r
}\r
\r
#current_chat_tools_query {\r
    min-width: 220px;\r
}\r
\r
#current_chat_tools_insert_role {\r
    min-width: 120px;\r
}\r
\r
#current_chat_tools_insert_at {\r
    width: 110px;\r
}\r
\r
#current_chat_tools_panel .chat_tools_button.menu_button {\r
    width: fit-content;\r
    white-space: nowrap;\r
    margin: 0;\r
}\r
\r
#current_chat_tools_panel .chat_tools_button.menu_button.disabled {\r
    pointer-events: none;\r
}\r
\r
#current_chat_tools_list {\r
    display: flex;\r
    flex-direction: column;\r
    gap: 4px;\r
    max-height: 260px;\r
    overflow-y: auto;\r
    padding-right: 2px;\r
}\r
\r
.current_chat_tools_list_item {\r
    display: flex;\r
    align-items: flex-start;\r
    gap: 8px;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 6px;\r
    background-color: var(--SmartThemeChatTintColor);\r
    padding: 6px 8px;\r
    white-space: normal;\r
    cursor: pointer;\r
}\r
\r
.current_chat_tools_list_item.selected {\r
    border-color: var(--SmartThemeQuoteColor);\r
    background-color: var(--SmartThemeBlurTintColor);\r
}\r
\r
.current_chat_tools_list_item.active {\r
    outline: 1px solid var(--SmartThemeQuoteColor);\r
}\r
\r
.current_chat_tools_list_meta {\r
    display: flex;\r
    align-items: center;\r
    gap: 8px;\r
    font-size: calc(var(--mainFontSize) * 0.86);\r
    opacity: 0.9;\r
}\r
\r
.current_chat_tools_list_preview {\r
    font-size: calc(var(--mainFontSize) * 0.92);\r
    line-height: 1.25;\r
    white-space: nowrap;\r
    overflow: hidden;\r
    text-overflow: ellipsis;\r
}\r
\r
#chat .mes.chat_tools_match_active {\r
    outline: none !important;\r
    box-shadow: none !important;\r
    background-color: rgba(225, 138, 36, 0.14) !important;\r
}\r
\r
#chat .mes.chat_tools_match_active .mes_block {\r
    border-left: 3px solid var(--SmartThemeQuoteColor) !important;\r
}\r
\r
#chat .mes.chat_tools_match_found .mes_block {\r
    box-shadow: none;\r
}\r
\r
#chat .mes.chat_tools_match_found {\r
    background-color: rgba(225, 138, 36, 0.06);\r
}\r
\r
#current_chat_tools_list mark.chat_tools_match_mark {\r
    background: var(--SmartThemeQuoteColor);\r
    color: var(--SmartThemeBodyColor);\r
    border-radius: 3px;\r
    padding: 0 2px;\r
}\r
\r
#chat mark.chat_tools_inline_mark {\r
    background: rgba(225, 138, 36, 0.45);\r
    color: inherit;\r
    border-radius: 2px;\r
    padding: 0 1px;\r
}\r
\r
\r
@media only screen and (min-width: 1024px) and (-webkit-min-device-pixel-ratio: 2) and (pointer: fine) {\r
    #form_sheld {\r
        margin-bottom: 4px;\r
    }\r
}\r
\r
#send_form {\r
    display: flex;\r
    flex-wrap: wrap;\r
    align-items: center;\r
    width: 100%;\r
    margin: 0 auto 0 auto;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 0 0 10px 10px;\r
    background-color: var(--SmartThemeBlurTintColor);\r
    backdrop-filter: var(--SmartThemeBackdropFilter);\r
}\r
\r
\r
\r
#nonQRFormItems {\r
    padding: 0;\r
    border: 0;\r
    position: relative;\r
    background-position: center;\r
    display: flex;\r
    flex-direction: row;\r
    column-gap: 5px;\r
    font-size: var(--bottomFormIconSize);\r
    order: 25;\r
    width: 100%;\r
}\r
\r
#leftSendForm,\r
#rightSendForm {\r
    display: flex;\r
    flex-wrap: wrap;\r
}\r
\r
#leftSendForm {\r
    order: 1;\r
    padding-left: 2px;\r
\r
}\r
\r
#rightSendForm {\r
    order: 3;\r
    padding-right: 2px;\r
}\r
\r
#rightSendForm>div:not(.mes_stop),\r
#leftSendForm>div {\r
    width: var(--bottomFormBlockSize);\r
    height: var(--bottomFormBlockSize);\r
    margin: 0;\r
    border: none;\r
    cursor: pointer;\r
    opacity: 0.7;\r
    display: flex;\r
    align-items: center;\r
    justify-content: center;\r
    transition: opacity var(--animation-duration-2x);\r
}\r
\r
#rightSendForm>div:hover,\r
#leftSendForm>div:hover {\r
    opacity: 1;\r
    filter: brightness(1.2);\r
}\r
\r
#send_but {\r
    order: 2;\r
}\r
\r
#mes_continue {\r
    order: 1;\r
}\r
\r
#mes_impersonate {\r
    order: 1;\r
}\r
\r
#send_form .mes_stop {\r
    display: none;\r
    order: 2;\r
    padding-right: 2px;\r
    place-self: center;\r
    cursor: pointer;\r
    transition: var(--animation-duration-2x);\r
    opacity: 0.7;\r
}\r
\r
\r
#form_sheld.isExecutingCommandsFromChatInput {\r
\r
    #send_but,\r
    #mes_continue {\r
        visibility: hidden;\r
        width: 0;\r
        height: 0;\r
        opacity: 0;\r
    }\r
\r
    #rightSendForm>div:not(.mes_send).stscript_btn {\r
\r
        &.stscript_pause,\r
        &.stscript_stop {\r
            display: flex;\r
        }\r
    }\r
\r
    &.script_paused {\r
        #rightSendForm>div:not(.mes_send).stscript_btn {\r
            &.stscript_pause {\r
                display: none;\r
            }\r
\r
            &.stscript_continue {\r
                display: flex;\r
            }\r
        }\r
    }\r
}\r
\r
@supports not selector(&) {\r
    .stscript_btn {\r
        display: none;\r
    }\r
}\r
\r
#rightSendForm>div:not(.mes_send) {\r
    &.stscript_btn {\r
        padding-right: 2px;\r
        place-self: center;\r
        cursor: pointer;\r
        transition: var(--animation-duration-2x);\r
        opacity: 1;\r
        display: none;\r
\r
        &.stscript_pause>.fa-solid {\r
            background-color: rgb(146, 190, 252);\r
        }\r
\r
        &.stscript_continue>.fa-solid {\r
            background-color: rgb(146, 190, 252);\r
        }\r
\r
        &.stscript_stop>.fa-solid {\r
            background-color: rgb(215, 136, 114);\r
        }\r
\r
        >.fa-solid {\r
            --toastInfoColor: #2F96B4;\r
            --progColor: rgba(0, 128, 0, 0.839);\r
            border-radius: 35%;\r
            border: 0 solid var(--progColor);\r
            aspect-ratio: 1 / 1;\r
            display: flex;\r
            color: rgb(24 24 24);\r
            font-size: 0.5em;\r
            height: var(--bottomFormIconSize);\r
            justify-content: center;\r
            align-items: center;\r
            box-shadow:\r
                0 0 0 var(--progColor),\r
                0 0 0 var(--progColor);\r
        }\r
    }\r
}\r
\r
#options_button {\r
    width: var(--bottomFormBlockSize);\r
    height: var(--bottomFormBlockSize);\r
    font-size: var(--bottomFormIconSize);\r
    margin: 0;\r
    border: none;\r
    position: relative;\r
    opacity: 0.7;\r
    cursor: pointer;\r
    z-index: 2001;\r
    margin-left: 10px;\r
    padding: 0;\r
    transition: var(--animation-duration-2x);\r
    display: flex;\r
    align-items: center;\r
    order: 2;\r
}\r
\r
.font-family-reset {\r
    font-family: var(--mainFontFamily);\r
    font-size: var(--mainFontSize);\r
    font-weight: 400;\r
}\r
\r
#options,\r
#extensionsMenu,\r
.popup .popper-modal {\r
    display: flex;\r
    z-index: 29999;\r
    background-color: var(--SmartThemeBlurTintColor);\r
    -webkit-backdrop-filter: var(--SmartThemeBackdropFilter);\r
    backdrop-filter: var(--SmartThemeBackdropFilter);\r
    box-shadow: 0 0 10px rgba(0, 0, 0, 0.5);\r
    flex-flow: column;\r
    border-radius: 10px;\r
    padding: 2px;\r
}\r
\r
#extensionsMenu,\r
.options-content {\r
    padding: 2px;\r
}\r
\r
.options-content,\r
.list-group {\r
    overflow: hidden;\r
    display: block;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 10px;\r
    z-index: 2000;\r
    font-size: calc(var(--mainFontSize) * 1.1);\r
}\r
\r
#extensionsMenu,\r
#options .options-content {\r
    max-height: calc(100vh - calc(2 * var(--bottomFormBlockSize) + 10px));\r
    max-height: calc(100dvh - calc(2 * var(--bottomFormBlockSize) + 10px));\r
    overflow-y: auto;\r
}\r
\r
.options-content i,\r
.extensionsMenuExtensionButton {\r
    height: 20px;\r
    width: 20px;\r
    font-size: calc(var(--mainFontSize) * 1.1);\r
    display: flex;\r
    align-items: center;\r
    justify-content: center;\r
    pointer-events: none;\r
}\r
\r
.options-content hr {\r
    margin: 0;\r
    padding: 0;\r
    border-top: 1px solid var(--SmartThemeBorderColor);\r
    background: none;\r
}\r
\r
#extensionsMenuButton {\r
    order: 4;\r
    padding: 1px;\r
}\r
\r
.options-content a,\r
#extensionsMenu>.extension_container>div,\r
#extensionsMenu>div:not(.extension_container),\r
.list-group>div,\r
.list-group .list-group-item,\r
#sd_dropdown .list-group span {\r
    color: var(--SmartThemeBodyColor);\r
    padding: 5px 5px;\r
    padding-bottom: 5px;\r
    text-decoration: none;\r
    display: flex;\r
    column-gap: 10px;\r
    cursor: pointer;\r
    align-items: baseline;\r
}\r
\r
#extensionsMenu>.extension_container>div,\r
#extensionsMenu>div:not(.extension_container),\r
.options-content a,\r
.list-group-item {\r
    opacity: 0.5;\r
}\r
\r
#extensionsMenu>.extension_container>div:hover,\r
#extensionsMenu>div:not(.extension_container):hover,\r
.options-content a:hover,\r
.list-group-item:hover {\r
    opacity: 1;\r
}\r
\r
.options-content a div:first-child {\r
    min-width: 20px;\r
}\r
\r
.options-content span {\r
    vertical-align: middle;\r
}\r
\r
.option-impersonate-row {\r
    display: flex;\r
    align-items: center;\r
    gap: 2px;\r
}\r
\r
.option-impersonate-row #option_impersonate {\r
    flex: 1 1 auto;\r
    min-width: 0;\r
}\r
\r
#option_impersonate_settings {\r
    flex: 0 0 auto;\r
    display: inline-flex;\r
    align-items: center;\r
    justify-content: center;\r
    padding: 5px 6px;\r
    margin: 0;\r
    border: 0;\r
    background: transparent;\r
    color: var(--SmartThemeBodyColor);\r
    opacity: 0.5;\r
    cursor: pointer;\r
    border-radius: 6px;\r
}\r
\r
#option_impersonate_settings:hover,\r
#option_impersonate_settings:focus-visible {\r
    opacity: 1;\r
}\r
\r
.impersonate_settings_form {\r
    gap: 8px;\r
    margin-top: 4px;\r
}\r
\r
.impersonate_settings_field {\r
    gap: 4px;\r
    width: 100%;\r
}\r
\r
.impersonate_settings_actions {\r
    gap: 6px;\r
    flex-wrap: wrap;\r
    margin-top: 4px;\r
}\r
\r
.impersonate_settings_popup {\r
    gap: 10px;\r
    min-width: min(440px, 85vw);\r
    text-align: left;\r
}\r
\r
.auto_hide {\r
    content-visibility: auto;\r
}\r
\r
.mes {\r
    display: flex;\r
    align-items: flex-start;\r
    padding: 10px 10px 0 10px;\r
    margin-top: 0;\r
    width: 100%;\r
    color: var(--SmartThemeBodyColor);\r
    position: relative;\r
}\r
\r
#chat .mes.selected {\r
\r
    background-color: rgb(102, 0, 0);\r
}\r
\r
#chat .style-pins {\r
    visibility: hidden;\r
    position: fixed;\r
    left: -9999px;\r
    top: -9999px;\r
    width: 0;\r
    height: 0;\r
    opacity: 0;\r
    pointer-events: none;\r
}\r
\r
.mes q:before,\r
.mes q:after {\r
    content: '';\r
\r
}\r
\r
.last_mes {\r
    margin-bottom: 0 !important;\r
\r
}\r
\r
.last_mes:has(.mes_text:empty):has(.mes_reasoning_details) .mes_reasoning:not(:empty) {\r
    margin-bottom: var(--mes-right-spacing);\r
}\r
\r
\r
\r
.mes {\r
    --swipeCounterHeight: 15px;\r
    --swipeCounterMargin: 5px;\r
}\r
\r
\r
\r
.slide {\r
    animation: slide calc(var(--slide-mes-x-duration, var(--animation-duration, 125ms))) ease-in-out forwards;\r
    -webkit-animation: slide calc(var(--slide-mes-x-duration, var(--animation-duration, 125ms))) ease-in-out forwards;\r
    will-change: transform;\r
}\r
\r
.swipe_right,\r
.swipe_left {\r
    width: 25px;\r
    height: 25px;\r
    opacity: 0.3;\r
    align-items: center;\r
    justify-content: center;\r
    z-index: 9999;\r
    grid-row-start: 2;\r
    font-size: 20px;\r
    cursor: pointer;\r
    align-self: center;\r
    pointer-events: auto;\r
}\r
\r
.swipe_left {\r
    position: absolute;\r
    bottom: calc(var(--swipeCounterHeight) + var(--swipeCounterMargin));\r
    flex-flow: column;\r
}\r
\r
.swipeRightBlock {\r
    position: absolute;\r
    right: 0;\r
    bottom: 0;\r
    pointer-events: none;\r
}\r
\r
.swipes-counter {\r
    opacity: 0.3;\r
    color: var(--SmartThemeBodyColor);\r
    font-size: 12px;\r
    padding: 0 5px;\r
    font-family: var(--mainFontFamily);\r
    font-weight: 400;\r
    align-self: center;\r
    min-width: 40px;\r
    display: flex;\r
    justify-content: center;\r
    margin-bottom: var(--swipeCounterMargin);\r
    height: var(--swipeCounterHeight);\r
    pointer-events: auto;\r
}\r
\r
.swipes-counter.swipe-picker-enabled {\r
    cursor: pointer;\r
}\r
\r
.swipes-counter.swipe-picker-enabled:hover,\r
.swipes-counter.swipe-picker-enabled:focus-visible {\r
    opacity: 0.7;\r
}\r
\r
.swipe_picker_header {\r
    position: sticky;\r
    top: 0;\r
    z-index: 1;\r
}\r
\r
.swipe_picker_popup .popup-body,\r
.swipe_picker_popup .popup-content {\r
    display: flex;\r
    flex-direction: column;\r
    min-height: 0;\r
    overflow: hidden;\r
}\r
\r
\r
body.swipeAllMessages .mes:not(.last_mes) .swipes-counter {\r
\r
    opacity: 0.3;\r
    display: flex;\r
}\r
\r
.swipe_left {\r
    right: auto;\r
    left: 20px;\r
}\r
\r
.swipe_right {\r
    right: 5px;\r
    align-self: center;\r
    display: flex;\r
}\r
\r
\r
.last_swipe :is(.swipes-counter, .swipe_right) {\r
    opacity: 0.7;\r
\r
\r
    transition-duration: calc(var(--animation-duration-2x) * 0.7/0.3);\r
}\r
\r
.fade :is(.swipes-counter, .swipe_left, .swipe_right){\r
\r
\r
\r
    transition: opacity calc(var(--animation-duration) * 2) ease-in;\r
\r
\r
    @supports (transition-behavior: allow-discrete) {\r
        transition:\r
            opacity var(--animation-duration-2x) ease-in,\r
            display var(--animation-duration-2x) ease-in,\r
            visibility var(--animation-duration-2x) ease-in;\r
        transition-behavior: allow-discrete;\r
    }\r
}\r
\r
\r
body:not(.swipeAllMessages) .mes:not(.last_mes) :is(.swipe_left, .swipe_right, .swipes-counter),\r
\r
.mes:not(.swipes_visible) .swipe_left,\r
\r
.mes:not(.swipes_visible, .last_swipe) :is(.swipe_right),\r
\r
body.hideAllSwipeButtons :is(.swipe_left, .swipe_right),\r
.swipes-counter[hidden],\r
.swipe_right[hidden],\r
.swipe_left[hidden] {\r
\r
    opacity: 0 !important;\r
\r
    visibility: hidden;\r
\r
    interactivity: inert;\r
    pointer-events: none;\r
}\r
\r
.ui-settings {\r
    display: flex;\r
    flex-direction: column;\r
    flex-grow: 1;\r
}\r
\r
#avatars-style .range-block-range,\r
#chat-display .range-block-range,\r
#sheld-width .range-block-range {\r
    display: flex;\r
    flex-direction: column;\r
}\r
\r
.range-block-range-and-counter {\r
    flex: 1;\r
    flex-wrap: nowrap;\r
    display: flex;\r
}\r
\r
.change_name {\r
    display: flex;\r
    flex-direction: row;\r
    gap: 5px;\r
}\r
\r
.add_avatar {\r
    border: var(--avatar-base-border-radius) solid var(--SmartThemeBodyColor);\r
    margin: var(--avatar-base-border-radius);\r
    cursor: pointer;\r
    transition: filter var(--animation-duration) ease-in-out;\r
}\r
\r
.add_avatar:hover {\r
    filter: drop-shadow(0px 0px 5px var(--SmartThemeQuoteColor));\r
}\r
\r
.avatar {\r
    width: var(--avatar-base-width);\r
    height: var(--avatar-base-height);\r
    border-radius: var(--avatar-base-border-radius-round);\r
    border-style: none;\r
    flex: 1;\r
    transition: var(--animation-duration-2x);\r
}\r
\r
.last_mes .mesAvatarWrapper {\r
    padding-bottom: var(--avatar-base-height);\r
}\r
\r
.mes .avatar {\r
    cursor: pointer;\r
}\r
\r
.hotswap {\r
    margin: 5px;\r
    justify-content: space-evenly;\r
}\r
\r
#HotSwapWrapper {\r
    justify-content: space-evenly;\r
}\r
\r
.avatar.interactable {\r
    opacity: 0.6;\r
}\r
\r
.avatar.interactable:hover {\r
    opacity: 1;\r
    background-color: transparent !important;\r
    cursor: pointer;\r
}\r
\r
.avatar.avatar_collage img {\r
    width: 100%;\r
    height: 100%;\r
    object-fit: cover;\r
    object-position: center;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
}\r
\r
.avatar img {\r
    width: var(--avatar-base-width);\r
    height: var(--avatar-base-height);\r
    object-fit: cover;\r
    object-position: center center;\r
    border-radius: var(--avatar-base-border-radius-round);\r
    border: 1px solid var(--SmartThemeBorderColor);\r
\r
    box-shadow: 0 0 5px var(--black50a);\r
}\r
\r
.bogus_folder_select .avatar,\r
.character_select .avatar,\r
.avatars_inline .avatar {\r
    flex: unset;\r
}\r
\r
.avatars_inline {\r
    display: flex;\r
    gap: 5px;\r
    flex-wrap: wrap;\r
    overflow: hidden;\r
    max-height: calc(var(--avatar-base-height) + 2 * var(--avatar-base-border-radius));\r
}\r
\r
.bogus_folder_select .avatar {\r
    justify-content: center;\r
    background-color: var(--SmartThemeBlurTintColor);\r
    color: var(--SmartThemeBodyColor);\r
    outline-style: solid;\r
    outline-width: 1px;\r
    outline-color: var(--SmartThemeBorderColor);\r
}\r
\r
.avatars_inline_small .avatar,\r
.avatars_inline_small .avatar img {\r
    width: calc(var(--avatar-base-width) * var(--inline-avatar-small-factor));\r
    height: calc(var(--avatar-base-height) * var(--inline-avatar-small-factor));\r
}\r
\r
.avatars_inline_small {\r
    height: calc(var(--avatar-base-height) * var(--inline-avatar-small-factor) + 2 * var(--avatar-base-border-radius));\r
}\r
\r
.bogus_folder_select:not(.folder_closed) .bogus_folder_avatars_block {\r
    opacity: 1 !important;\r
}\r
\r
.avatars_inline .avatar {\r
    margin: calc(var(--avatar-base-border-radius));\r
}\r
\r
.avatars_inline .avatar:last-of-type {\r
    margin-right: calc(var(--avatar-base-border-radius));\r
}\r
\r
.avatars_multiline {\r
    max-height: fit-content;\r
    height: inherit;\r
}\r
\r
.mes_block {\r
    padding-top: 0;\r
    padding-left: 10px;\r
    width: 100%;\r
    overflow-x: hidden;\r
    overflow-y: clip;\r
}\r
\r
.mes_text,\r
.mes_reasoning {\r
    font-weight: 500;\r
    line-height: calc(var(--mainFontSize) + .5rem);\r
    max-width: 100%;\r
    overflow-wrap: anywhere;\r
}\r
\r
.mes_text {\r
    padding-left: 0;\r
    padding-top: 5px;\r
    padding-bottom: 5px;\r
    padding-right: var(--mes-right-spacing);\r
}\r
\r
.mes_text hr {\r
    opacity: 0.4;\r
}\r
\r
.mes_text.inline_media:not(:has(.edit_textarea)) {\r
    display: none;\r
}\r
\r
br {\r
    display: block;\r
    margin: 2px 0;\r
}\r
\r
textarea {\r
    width: 100%;\r
    resize: vertical;\r
    display: block;\r
    background-color: var(--black30a);\r
    outline: none;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 5px;\r
    color: var(--SmartThemeBodyColor);\r
    font-size: var(--mainFontSize);\r
    font-family: var(--mainFontFamily);\r
    padding: 5px 10px;\r
    max-height: 90vh;\r
    max-height: 90dvh;\r
}\r
\r
textarea.autoSetHeight {\r
    max-height: 50vh;\r
    max-height: 50dvh;\r
    field-sizing: content;\r
}\r
\r
input,\r
select,\r
button {\r
    font-family: var(--mainFontFamily), sans-serif;\r
    font-size: var(--mainFontSize);\r
    color: var(--SmartThemeBodyColor);\r
}\r
\r
#send_textarea {\r
    min-height: calc(var(--bottomFormBlockSize) + 2px);\r
    height: calc(var(--bottomFormBlockSize) + 2px);\r
    max-height: 50vh;\r
    max-height: 50dvh;\r
    word-wrap: break-word;\r
    resize: vertical;\r
    display: block;\r
    background-color: rgba(255, 0, 0, 0);\r
    border: 0;\r
    box-shadow: none;\r
    padding: 6px;\r
    font-family: var(--mainFontFamily);\r
    margin: 0;\r
    text-shadow: 0px 0px calc(var(--shadowWidth) * 1px) var(--SmartThemeShadowColor);\r
    flex: 1;\r
    order: 3;\r
    field-sizing: content;\r
\r
    --progColor: rgb(146, 190, 252);\r
    --progFlashColor: rgb(215, 136, 114);\r
    --progSuccessColor: rgb(81, 163, 81);\r
    --progErrorColor: rgb(189, 54, 47);\r
    --progAbortedColor: rgb(215, 136, 114);\r
    --progWidth: 3px;\r
    --progWidthClip: calc(var(--progWidth) + 2px);\r
    --prog: 0%;\r
    --progDone: 0;\r
    border-top: var(--progWidth) solid var(--progColor);\r
    clip-path: polygon(0% calc(var(--progDone) * var(--progWidthClip)),\r
            var(--prog) calc(var(--progDone) * var(--progWidthClip)),\r
            var(--prog) var(--progWidthClip),\r
            100% var(--progWidthClip),\r
            100% 100%,\r
            0% 100%);\r
    transition: clip-path var(--animation-duration-2x);\r
}\r
\r
#send_textarea:placeholder-shown {\r
    overflow: hidden;\r
}\r
\r
#send_textarea:focus-visible {\r
\r
    outline: none;\r
}\r
\r
#send_form:has(#send_textarea:focus-visible) {\r
    border-color: var(--interactable-outline-color-faint);\r
    outline: 1px solid var(--interactable-outline-color-faint);\r
}\r
\r
#form_sheld.isExecutingCommandsFromChatInput.script_paused #send_textarea {\r
    animation-name: script_progress_pulse;\r
    animation-duration: 1500ms;\r
    animation-timing-function: ease-in-out;\r
    animation-delay: 0s;\r
    animation-iteration-count: infinite;\r
}\r
\r
#form_sheld.script_success #send_textarea {\r
    border-top-color: var(--progSuccessColor);\r
}\r
\r
#form_sheld.script_error #send_textarea {\r
    border-top-color: var(--progErrorColor);\r
}\r
\r
#form_sheld.script_aborted #send_textarea {\r
    border-top-color: var(--progAbortedColor);\r
}\r
\r
.autoComplete-wrap {\r
    --targetOffset: 0;\r
    --direction: column;\r
    --leftOffset: 1vw;\r
    --rightOffset: 1vw;\r
    display: flex;\r
    flex-direction: var(--direction);\r
    position: absolute;\r
    left: var(--leftOffset);\r
    right: var(--rightOffset);\r
    z-index: 10000;\r
    pointer-events: none;\r
\r
    .autoComplete {\r
        pointer-events: all;\r
    }\r
\r
\r
    &.isFloating {\r
        --direction: row;\r
        left: 0;\r
        right: 0;\r
\r
        &:before {\r
            content: "";\r
            flex: 0 1 calc(var(--targetOffset) * 1px);\r
            display: block;\r
            pointer-events: none;\r
        }\r
\r
        .autoComplete {\r
            flex: 0 0 auto;\r
            width: 50vw;\r
        }\r
\r
\r
        &[data-macros-autocomplete-style="small"] .autoComplete {\r
            width: 33vw;\r
            max-width: 700px;\r
            min-width: 250px;\r
        }\r
\r
        &:after {\r
            content: "";\r
            flex: 1 1 0;\r
            display: block;\r
            pointer-events: none;\r
        }\r
    }\r
}\r
\r
.autoComplete-detailsWrap {\r
    --targetOffset: 0;\r
    --rightOffset: 1vw;\r
    --bottomOffset: 0;\r
    --leftOffset: 74vw;\r
    display: flex;\r
    flex-direction: column;\r
    position: absolute;\r
    top: 5vh;\r
    right: var(--rightOffset);\r
    bottom: var(--bottomOffset);\r
    left: var(--leftOffset);\r
    z-index: 10000;\r
    pointer-events: none;\r
\r
    &:before {\r
        content: "";\r
        flex: 0 1 calc(var(--targetOffset) * 1px - 5vh);\r
        display: block;\r
    }\r
\r
    .autoComplete-details {\r
        flex: 0 0 auto;\r
        max-height: 80vh;\r
        pointer-events: all;\r
    }\r
\r
    &:after {\r
        content: "";\r
        flex: 1 1 0;\r
        display: block;\r
    }\r
\r
    &.isFloating {\r
        flex-direction: row;\r
        left: 0;\r
        right: 0;\r
\r
        .autoComplete-details {\r
            max-height: unset;\r
            width: 25vw;\r
        }\r
\r
\r
        &[data-macros-autocomplete-style="small"] .autoComplete-details {\r
            width: 33vw;\r
            max-width: 700px;\r
            min-width: 250px;\r
        }\r
\r
        &[data-macros-autocomplete-style="small"] {\r
            &.left {\r
                &:before {\r
                    flex: 0 1 calc(var(--targetOffset) * 1px - 33vw);\r
                }\r
\r
                &:after {\r
                    flex: 1 0 auto;\r
                    max-width: 33vw;\r
                }\r
            }\r
\r
            &.right {\r
                &:before {\r
                    flex: 0 0 calc(var(--targetOffset) * 1px + 33vw);\r
                }\r
            }\r
\r
            &.full {\r
                .autoComplete-details {\r
                    max-width: 33vw;\r
                }\r
            }\r
        }\r
\r
        &.left {\r
            &:before {\r
                flex: 0 1 calc(var(--targetOffset) * 1px - 25vw);\r
            }\r
\r
            &:after {\r
                flex: 1 0 auto;\r
                max-width: 50vw;\r
            }\r
        }\r
\r
        &.right {\r
            &:before {\r
                flex: 0 0 calc(var(--targetOffset) * 1px + 50vw);\r
            }\r
        }\r
\r
        &.full {\r
            &:before {\r
                content: "";\r
                flex: 0 1 calc(var(--targetOffset) * 1px);\r
                display: block;\r
            }\r
\r
            .autoComplete-details {\r
                flex: 0 0 auto;\r
                max-width: 50vw;\r
                width: unset;\r
            }\r
\r
            &:after {\r
                content: "";\r
                flex: 1 1 0;\r
                display: block;\r
            }\r
        }\r
    }\r
}\r
\r
\r
body[data-stscript-style="dark"] {\r
    --ac-style-color-border: rgba(69 69 69 / 1);\r
    --ac-style-color-background: rgba(32 32 32 / 1);\r
    --ac-style-color-text: rgba(204 204 204 / 1);\r
    --ac-style-color-matchedBackground: rgba(0 0 0 / 0);\r
    --ac-style-color-matchedText: rgba(108 171 251 / 1);\r
    --ac-style-color-selectedBackground: rgba(32 57 92 / 1);\r
    --ac-style-color-selectedText: rgba(255 255 255 / 1);\r
    --ac-style-color-notSelectableBackground: rgb(65, 78, 95);\r
    --ac-style-color-notSelectableText: rgba(255 255 255 / 1);\r
    --ac-style-color-hoveredBackground: rgba(43 45 46 / 1);\r
    --ac-style-color-hoveredText: rgba(204 204 204 / 1);\r
    --ac-style-color-argName: rgba(171 209 239 / 1);\r
    --ac-style-color-type: rgba(131 199 177 / 1);\r
    --ac-style-color-cmd: rgba(219 219 173 / 1);\r
    --ac-style-color-symbol: rgba(115 156 211 / 1);\r
    --ac-style-color-string: rgba(190 146 122 / 1);\r
    --ac-style-color-number: rgba(188 205 170 / 1);\r
    --ac-style-color-variable: rgba(131 193 252 / 1);\r
    --ac-style-color-variableLanguage: rgba(98 160 251 / 1);\r
    --ac-style-color-punctuation: rgba(242 214 48 / 1);\r
    --ac-style-color-punctuationL1: rgba(195 118 210 / 1);\r
    --ac-style-color-punctuationL2: rgba(98 160 251 / 1);\r
    --ac-style-color-currentParenthesis: rgba(195 118 210 / 1);\r
    --ac-style-color-comment: rgba(122 151 90 / 1);\r
    --ac-style-color-keyword: rgba(182 137 190 / 1);\r
}\r
\r
body[data-stscript-style="light"] {\r
    --ac-style-color-border: rgba(200 200 200 / 1);\r
    --ac-style-color-background: rgba(248 248 248 / 1);\r
    --ac-style-color-text: rgba(59 59 59 / 1);\r
    --ac-style-color-matchedBackground: rgba(0 0 0 / 0);\r
    --ac-style-color-matchedText: rgba(61 104 188 / 1);\r
    --ac-style-color-selectedBackground: rgba(232 232 232 / 1);\r
    --ac-style-color-selectedText: rgba(0 0 0 / 1);\r
    --ac-style-color-notSelectableBackground: rgba(232 232 232 / 1);\r
    --ac-style-color-notSelectableText: rgb(83, 83, 83);\r
    --ac-style-color-hoveredBackground: rgba(242 242 242 / 1);\r
    --ac-style-color-hoveredText: rgba(59 59 59 / 1);\r
    --ac-style-color-argName: rgba(16 24 125 / 1);\r
    --ac-style-color-type: rgba(80 127 152 / 1);\r
    --ac-style-color-cmd: rgba(113 94 43 / 1);\r
    --ac-style-color-symbol: rgba(36 37 249 / 1);\r
    --ac-style-color-string: rgba(139 31 24 / 1);\r
    --ac-style-color-number: rgba(76 132 91 / 1);\r
    --ac-style-color-variable: rgba(16 24 125 / 1);\r
    --ac-style-color-currentParenthesis: rgba(195 118 210 / 1);\r
    --ac-style-color-comment: rgba(70 126 26 / 1);\r
    --ac-style-color-keyword: rgba(182 137 190 / 1);\r
}\r
\r
body[data-stscript-style="theme"] {\r
    --ac-style-color-border: var(--SmartThemeBorderColor);\r
    --ac-style-color-background: var(--SmartThemeBlurTintColor);\r
    --ac-style-color-text: var(--SmartThemeEmColor);\r
    --ac-style-color-matchedBackground: rgba(0 0 0 / 0);\r
    --ac-style-color-matchedText: var(--SmartThemeQuoteColor);\r
    --ac-style-color-selectedBackground: color-mix(in srgb, rgb(128 128 128) 75%, var(--SmartThemeChatTintColor));\r
    --ac-style-color-selectedText: var(--SmartThemeBodyColor);\r
    --ac-style-color-notSelectableBackground: color-mix(in srgb, rgb(128 128 128) 50%, var(--SmartThemeChatTintColor));\r
    --ac-style-color-notSelectableText: var(--SmartThemeBodyColor);\r
    --ac-style-color-hoveredBackground: color-mix(in srgb, rgb(128 128 128) 30%, var(--SmartThemeChatTintColor));\r
    --ac-style-color-hoveredText: var(--SmartThemeEmColor);\r
    --ac-style-color-argName: rgba(171 209 239 / 1);\r
    --ac-style-color-type: rgba(131 199 177 / 1);\r
    --ac-style-color-cmd: rgba(219 219 173 / 1);\r
    --ac-style-color-symbol: rgba(115 156 211 / 1);\r
    --ac-style-color-string: rgba(190 146 122 / 1);\r
    --ac-style-color-variable: rgba(131 193 252 / 1);\r
    --ac-style-color-currentParenthesis: rgba(195 118 210 / 1);\r
    --ac-style-color-comment: rgba(122 151 90 / 1);\r
    --ac-style-color-keyword: rgba(182 137 190 / 1);\r
}\r
\r
body {\r
    --ac-font-scale: 0.8;\r
}\r
\r
.autoComplete,\r
.autoComplete-details {\r
    --ac-color-border: var(--ac-style-color-border, rgba(69 69 69 / 1));\r
    --ac-color-background: var(--ac-style-color-background, rgba(32 32 32 / 1));\r
    --ac-color-text: var(--ac-style-color-text, rgba(204 204 204 / 1));\r
    --ac-color-matchedBackground: var(--ac-style-color-matchedBackground, rgba(0 0 0 / 0));\r
    --ac-color-matchedText: var(--ac-style-color-matchedText, rgba(108 171 251 / 1));\r
    --ac-color-selectedBackground: var(--ac-style-color-selectedBackground, rgba(32 57 92 / 1));\r
    --ac-color-selectedText: var(--ac-style-color-selectedText, rgba(255 255 255 / 1));\r
    --ac-color-notSelectableBackground: var(--ac-style-color-notSelectableBackground, rgb(60, 73, 92));\r
    --ac-color-notSelectableText: var(--ac-style-color-notSelectableText, rgba(255 255 255 / 1));\r
    --ac-color-hoveredBackground: var(--ac-style-color-hoveredBackground, rgba(43 45 46 / 1));\r
    --ac-color-hoveredText: var(--ac-style-color-hoveredText, rgba(204 204 204 / 1));\r
    --ac-color-argName: var(--ac-style-color-argName, rgba(171 209 239 / 1));\r
    --ac-color-type: var(--ac-style-color-type, rgba(131 199 177 / 1));\r
    --ac-color-cmd: var(--ac-style-color-cmd, rgba(219 219 173 / 1));\r
    --ac-color-symbol: var(--ac-style-color-symbol, rgba(115 156 211 / 1));\r
    --ac-color-string: var(--ac-style-color-string, rgba(190 146 122 / 1));\r
    --ac-color-number: var(--ac-style-color-number, rgba(188 205 170 / 1));\r
    --ac-color-variable: var(--ac-style-color-variable, rgba(131 193 252 / 1));\r
    --ac-color-variableLanguage: var(--ac-style-color-variableLanguage, rgba(98 160 251 / 1));\r
    --ac-color-punctuation: var(--ac-style-color-punctuation, rgba(242 214 48 / 1));\r
    --ac-color-punctuationL1: var(--ac-style-color-punctuationL1, rgba(195 118 210 / 1));\r
    --ac-color-punctuationL2: var(--ac-style-color-punctuationL2, rgba(98 160 251 / 1));\r
    --ac-color-currentParenthesis: var(--ac-style-color-currentParenthesis, rgba(195 118 210 / 1));\r
    --ac-color-comment: var(--ac-style-color-comment, rgba(122 151 90 / 1));\r
    --ac-color-keyword: var(--ac-style-color-keyword, rgba(182 137 190 / 1));\r
\r
    font-size: calc(var(--ac-font-scale) * 1em);\r
\r
    --bottom: 50vh;\r
    background: var(--ac-color-background);\r
    backdrop-filter: var(--SmartThemeBackdropFilter);\r
    border: 1px solid var(--ac-color-border);\r
    border-radius: 3px;\r
    color: var(--ac-color-text);\r
    max-height: calc(95vh - var(--bottom));\r
    list-style: none;\r
    margin: 0px;\r
    overflow: auto;\r
    padding: 0px;\r
    padding-bottom: 1px;\r
    line-height: 1.2;\r
    text-align: left;\r
    z-index: 10000;\r
\r
    * {\r
        text-shadow: none;\r
    }\r
}\r
\r
body[data-stscript-style] .autoComplete [data-option-type] {\r
    &[data-option-type="enum"] .type {\r
        color: var(--ac-color-string);\r
    }\r
\r
    &[data-option-type="command"] .type {\r
        color: var(--ac-color-cmd);\r
    }\r
\r
    &[data-option-type="namedArgument"] .type {\r
        color: var(--ac-color-argName);\r
    }\r
\r
    &[data-option-type="variable"] .type {\r
        color: var(--ac-color-punctuationL1);\r
    }\r
\r
    &[data-option-type="qr"] .type {\r
        color: var(--ac-color-variable);\r
    }\r
\r
    &[data-option-type="macro"] .type {\r
        color: var(--ac-color-variableLanguage);\r
    }\r
\r
    &[data-option-type="number"] .type {\r
        color: var(--ac-color-number);\r
    }\r
\r
    &[data-option-type="name"] .type {\r
        color: var(--ac-color-type);\r
    }\r
}\r
\r
body[data-stscript-style] .hljs.language-stscript {\r
    * {\r
        text-shadow: none !important;\r
    }\r
\r
    text-shadow: none !important;\r
\r
    background-color: var(--ac-style-color-background);\r
    color: var(--ac-style-color-text);\r
\r
    .hljs-title.function_ {\r
        color: var(--ac-style-color-cmd);\r
    }\r
\r
    .hljs-title.function_.invoke__ {\r
        color: var(--ac-style-color-cmd);\r
    }\r
\r
    .hljs-string {\r
        color: var(--ac-style-color-string);\r
    }\r
\r
    .hljs-number {\r
        color: var(--ac-style-color-number);\r
    }\r
\r
    .hljs-variable {\r
        color: var(--ac-style-color-variable);\r
    }\r
\r
    .hljs-variable.language_ {\r
        color: var(--ac-style-color-variableLanguage);\r
    }\r
\r
    .hljs-property {\r
        color: var(--ac-style-color-argName);\r
    }\r
\r
    .hljs-punctuation {\r
        color: var(--ac-style-color-punctuation);\r
    }\r
\r
    .hljs-comment {\r
        color: var(--ac-style-color-comment);\r
    }\r
\r
    .hljs-abort {\r
        color: var(--ac-style-color-abort, #e38e23);\r
        font-weight: bold;\r
    }\r
\r
    .hljs-keyword {\r
        color: var(--ac-style-color-keyword);\r
        font-weight: bold;\r
    }\r
\r
    .hljs-pipe {\r
        color: var(--ac-style-color-punctuation);\r
    }\r
\r
    .hljs-pipebreak {\r
        color: var(--ac-style-color-type);\r
    }\r
\r
    .hljs-closure {\r
        >.hljs-punctuation {\r
            color: var(--ac-style-color-punctuation);\r
        }\r
\r
        .hljs-closure {\r
            >.hljs-punctuation {\r
                color: var(--ac-style-color-punctuationL1);\r
            }\r
\r
            .hljs-closure {\r
                >.hljs-punctuation {\r
                    color: var(--ac-style-color-punctuationL2);\r
                }\r
\r
                .hljs-closure {\r
                    >.hljs-punctuation {\r
                        color: var(--ac-style-color-punctuation);\r
                    }\r
\r
                    .hljs-closure {\r
                        >.hljs-punctuation {\r
                            color: var(--ac-style-color-punctuationL1);\r
                        }\r
\r
                        .hljs-closure {\r
                            >.hljs-punctuation {\r
                                color: var(--ac-style-color-punctuationL2);\r
                            }\r
                        }\r
                    }\r
                }\r
            }\r
        }\r
    }\r
}\r
\r
.autoComplete {\r
    padding-bottom: 1px;\r
    display: grid;\r
    grid-template-columns: 0fr auto minmax(50%, 1fr);\r
    align-items: center;\r
    max-height: calc(95vh - var(--bottom));\r
    container-type: inline-size;\r
\r
    >.item {\r
        cursor: pointer;\r
        padding: 3px;\r
        text-shadow: none;\r
        display: flex;\r
        gap: 0.5em;\r
        display: contents;\r
\r
        >.stopgap {\r
            opacity: 0.75;\r
            display: none;\r
        }\r
\r
        @container (max-width: 80em) {\r
            .specs {\r
                grid-column: 2 / 4;\r
            }\r
\r
            >.help {\r
                grid-column: 2 / 4;\r
                padding-left: 1em;\r
                opacity: 0.75;\r
                height: auto;\r
            }\r
\r
            >.stopgap {\r
                display: inline-block;\r
            }\r
        }\r
\r
        &.blank {\r
            display: block;\r
            grid-column: 1 / 4;\r
        }\r
\r
        &:hover>* {\r
            background-color: var(--ac-color-hoveredBackground);\r
            color: var(--ac-color-hoveredText);\r
        }\r
\r
        &.selected>* {\r
            background-color: var(--ac-color-selectedBackground);\r
            color: var(--ac-color-selectedText);\r
        }\r
\r
        &.selected.not-selectable>* {\r
            background-color: var(--ac-color-notSelectableBackground);\r
            color: var(--ac-color-notSelectableText);\r
        }\r
\r
        >* {\r
            height: 100%;\r
        }\r
\r
        >*+* {\r
            padding-left: 0.5em;\r
        }\r
\r
        >.type {\r
            flex: 0 0 auto;\r
            display: inline-flex;\r
            justify-content: center;\r
            width: 2.25em;\r
            font-size: 0.8em;\r
            text-align: center;\r
\r
            white-space: nowrap;\r
            font-family: var(--monoFontFamily);\r
            line-height: calc(1.2em / 0.8);\r
\r
        }\r
\r
        >.specs {\r
            align-items: flex-start;\r
\r
            >.name {\r
                >.matched {\r
                    background-color: var(--ac-color-matchedBackground);\r
                    color: var(--ac-color-matchedText);\r
                    font-weight: bold;\r
                }\r
            }\r
\r
            >.body {\r
                flex-wrap: wrap;\r
                column-gap: 0.5em;\r
\r
                >.arguments {\r
                    display: contents;\r
                    height: 100%;\r
                }\r
            }\r
        }\r
\r
        >.help {\r
            height: 100%;\r
\r
            >.helpContent {\r
                text-overflow: ellipsis;\r
                overflow: hidden;\r
                font-size: 0.9em;\r
                white-space: nowrap;\r
                line-height: 1.2;\r
                max-height: 1.2em;\r
                display: block;\r
\r
                >* {\r
                    display: contents;\r
                }\r
            }\r
        }\r
    }\r
}\r
\r
.autoComplete-details {\r
    display: flex;\r
    flex-direction: column;\r
    gap: 0.5em;\r
\r
    >.specs {\r
        cursor: default;\r
        flex-direction: column;\r
        padding: 0.25em 0.25em 0.5em 0.25em;\r
        border-bottom: 1px solid var(--ac-color-border);\r
\r
        >.head {\r
            display: flex;\r
            gap: 0.5em;\r
        }\r
\r
        >.head>.name,\r
        >.name {\r
            flex: 1 1 auto;\r
            font-weight: bold;\r
            color: var(--ac-color-text);\r
            cursor: help;\r
\r
            &:hover {\r
                text-decoration: 1px dotted underline;\r
            }\r
        }\r
\r
        >.head>.rawQuotes {\r
            padding: 0 0.5em;\r
            cursor: help;\r
\r
            &:hover {\r
                text-decoration: 1px dotted underline;\r
            }\r
        }\r
\r
        >.head>.source {\r
            padding: 0 0.5em;\r
            cursor: help;\r
            display: flex;\r
            align-items: center;\r
            gap: 0.5em;\r
\r
            &.isThirdParty.isExtension {\r
                color: #F89406;\r
            }\r
\r
            &.isCore {\r
                color: transparent;\r
\r
                &.isExtension {\r
                    color: #51A351;\r
                }\r
\r
                &:after {\r
                    content: '';\r
                    order: -1;\r
                    height: 14px;\r
                    aspect-ratio: 1 / 1;\r
                    background-image: var(--luker-logo-url, );\r
                    background-size: contain;\r
                    background-repeat: no-repeat;\r
                }\r
            }\r
\r
            &:hover {\r
                text-decoration: 1px dotted underline;\r
            }\r
        }\r
\r
        >.body {\r
            flex-direction: column;\r
            gap: 0.5em;\r
\r
            >.arguments {\r
                margin: 0;\r
                padding-left: 1.25em;\r
\r
                >.argumentItem::marker {\r
                    color: color-mix(in srgb, var(--ac-color-text), var(--ac-style-color-background));\r
                }\r
\r
                .argumentSpec {\r
                    display: flex;\r
                    gap: 0.5em;\r
\r
                    .argument-default {\r
                        &:before {\r
                            content: " = ";\r
                            color: var(--ac-color-text);\r
                        }\r
\r
                        color: var(--ac-color-string);\r
                    }\r
                }\r
\r
                .argument {\r
                    cursor: help;\r
\r
                    &:hover:not(:has(.argument-name:hover, .argument-types:hover, .argument-enums:hover)) {\r
                        text-decoration: 1px dotted underline;\r
                    }\r
                }\r
\r
                .argument-name,\r
                .argument-types,\r
                .argument-enums,\r
                .argument-default {\r
                    cursor: help;\r
\r
                    &:hover {\r
                        text-decoration: 1px dotted underline;\r
                    }\r
                }\r
\r
                .argument.optional+.argument-description:before,\r
                .argumentSpec:has(.argument.optional)+.argument-description:before {\r
                    content: "(optional) ";\r
                    color: var(--ac-color-text);\r
                    opacity: 0.5;\r
                }\r
\r
                .argument-description {\r
                    margin-left: 0.5em;\r
                    font-family: var(--mainFontFamily);\r
                    font-size: 0.9em;\r
                }\r
            }\r
\r
            .returns {\r
                cursor: help;\r
\r
                &:hover {\r
                    text-decoration: 1px dotted underline;\r
                }\r
            }\r
        }\r
    }\r
\r
    >.help {\r
        padding: 0 0.5em 0.5em 0.5em;\r
\r
        div {\r
            margin-block-end: 1em;\r
        }\r
\r
        ul {\r
            margin: 0;\r
            padding-left: 1.5em;\r
        }\r
\r
        pre {\r
            margin: 0;\r
\r
            >code {\r
                display: block;\r
                padding: 1px;\r
                tab-size: 4;\r
            }\r
        }\r
    }\r
\r
    >.aliases {\r
        padding: 0 0.5em 0.5em 0.5em;\r
\r
        &:before {\r
            content: '(alias: ';\r
        }\r
\r
        >.alias {\r
            font-family: var(--monoFontFamily);\r
\r
            &+.alias:before {\r
                content: ', ';\r
            }\r
        }\r
\r
        &:after {\r
            content: ')';\r
        }\r
    }\r
}\r
\r
.autoComplete>.item,\r
.autoComplete-details {\r
    >.specs {\r
        display: flex;\r
        gap: 0.5em;\r
\r
        >.name {\r
            font-family: var(--monoFontFamily);\r
            white-space: nowrap;\r
\r
        }\r
\r
        >.body {\r
            display: flex;\r
\r
            >.arguments {\r
                font-family: var(--monoFontFamily);\r
\r
                .argument {\r
                    white-space: nowrap;\r
\r
                    &.namedArgument {\r
                        &:before {\r
                            content: "[";\r
                            color: var(--ac-color-text);\r
                        }\r
\r
                        &:after {\r
                            content: "]";\r
                            color: var(--ac-color-text);\r
                        }\r
\r
                        &.optional:after {\r
                            content: "]?";\r
                            color: var(--ac-color-text);\r
                        }\r
\r
                        >.argument-name {\r
                            color: var(--ac-color-argName);\r
                        }\r
                    }\r
\r
                    &.unnamedArgument {\r
                        &:before {\r
                            content: "(";\r
                            color: var(--ac-color-text);\r
                        }\r
\r
                        &.multiple:before {\r
                            content: "...(";\r
                            color: var(--ac-color-text);\r
                        }\r
\r
                        &:after {\r
                            content: ")";\r
                            color: var(--ac-color-text);\r
                        }\r
\r
                        &.optional:after {\r
                            content: ")?";\r
                            color: var(--ac-color-text);\r
                        }\r
                    }\r
\r
                    >.argument-name+.argument-types:before {\r
                        content: "=";\r
                        color: var(--ac-color-text);\r
                    }\r
\r
                    >.argument-types {\r
                        color: var(--ac-color-type);\r
                        word-break: break-all;\r
                        white-space: break-spaces;\r
\r
                        >.argument-type+.argument-type:before {\r
                            content: "|";\r
                            color: var(--ac-color-text);\r
                        }\r
\r
                        ;\r
                    }\r
\r
                    >.argument-types+.argument-enums,\r
                    >.argument-name+.argument-enums {\r
                        &:before {\r
                            content: "=";\r
                            color: var(--ac-color-text);\r
                        }\r
                    }\r
\r
                    >.argument-enums {\r
                        color: var(--ac-color-string);\r
                        word-break: break-all;\r
                        white-space: break-spaces;\r
\r
                        >.argument-enum+.argument-enum:before {\r
                            content: "|";\r
                            color: var(--ac-color-text);\r
                        }\r
\r
                        ;\r
                    }\r
                }\r
            }\r
\r
            >.returns {\r
                font-family: var(--monoFontFamily);\r
                color: var(--ac-color-text);\r
\r
                &:before {\r
                    content: "=> ";\r
                    color: var(--ac-color-symbol);\r
                }\r
            }\r
        }\r
    }\r
}\r
\r
@media screen and (max-width: 1000px) {\r
    .autoComplete-wrap {\r
        left: 1vw;\r
        right: 1vw;\r
    }\r
\r
    .autoComplete-detailsWrap:not(.full) {\r
        left: 50vw;\r
    }\r
}\r
\r
.slashCommandBrowser {\r
    >.search {\r
        display: flex;\r
        gap: 1em;\r
        align-items: baseline;\r
        white-space: nowrap;\r
\r
        >.searchLabel {\r
            flex: 1 1 auto;\r
            display: flex;\r
            gap: 0.5em;\r
            align-items: baseline;\r
\r
            >.searchInput {\r
                flex: 1 1 auto;\r
            }\r
        }\r
\r
        >.searchOptions {\r
            display: flex;\r
            gap: 1em;\r
            align-items: baseline;\r
        }\r
    }\r
\r
    >.commandContainer {\r
        display: flex;\r
        align-items: flex-start;\r
        container-type: inline-size;\r
\r
        >.autoComplete {\r
            flex: 1 1 auto;\r
            max-height: unset;\r
\r
            >.isFiltered {\r
                display: none;\r
            }\r
\r
            .specs {\r
                grid-column: 2 / 4;\r
            }\r
\r
            .help {\r
                grid-column: 2 / 4;\r
                padding-left: 1em;\r
                opacity: 0.75;\r
            }\r
        }\r
\r
        >.autoComplete-detailsWrap {\r
            flex: 0 0 auto;\r
            align-self: stretch;\r
            width: 30%;\r
            position: static;\r
\r
            &:before {\r
                flex: 0 1 calc(var(--targetOffset) * 1px);\r
            }\r
\r
            >.autoComplete-details {\r
                max-height: 50vh;\r
            }\r
        }\r
\r
        @container (max-width: 1000px) {\r
            >.autoComplete-detailsWrap {\r
                width: 50%;\r
                max-width: unset;\r
                position: absolute;\r
                left: unset;\r
                right: 0;\r
                top: 0;\r
            }\r
        }\r
    }\r
}\r
\r
.editor_maximize {\r
    padding: 2px;\r
}\r
\r
#character_popup .editor_maximize {\r
    cursor: pointer;\r
    margin: 3px;\r
    opacity: 0.75;\r
    filter: grayscale(1);\r
    -webkit-transition: all var(--animation-duration-2x) ease-in-out;\r
    transition: all var(--animation-duration-2x) ease-in-out;\r
}\r
\r
#character_popup .editor_maximize:hover {\r
    opacity: 1;\r
}\r
\r
.text_pole::placeholder {\r
    color: var(--SmartThemeEmColor) !important;\r
    opacity: 0.7;\r
}\r
\r
textarea::placeholder {\r
    color: var(--SmartThemeEmColor) !important;\r
    opacity: 0.7;\r
}\r
\r
#send_textarea::placeholder {\r
    color: var(--SmartThemeEmColor) !important;\r
    text-align: center;\r
    white-space: nowrap;\r
}\r
\r
#creator_notes_spoiler {\r
    border: 0;\r
    font-size: calc(var(--mainFontSize)*.8);\r
    padding: 5px 0;\r
}\r
\r
#creator_notes_spoiler p:last-child {\r
    margin-bottom: 0;\r
}\r
\r
@media screen and (max-width: 1000px) {\r
    #form_create textarea {\r
        flex-grow: 1;\r
        min-height: 20dvh;\r
    }\r
}\r
\r
@media screen and (min-width: 1001px) {\r
    #description_textarea {\r
        height: 29vh;\r
        height: 29dvh;\r
    }\r
\r
    #firstmessage_textarea {\r
        resize: none;\r
        flex: 1;\r
    }\r
}\r
\r
#character_name_pole {\r
    margin-bottom: 0;\r
}\r
\r
#character_cross {\r
    position: absolute;\r
    right: 5px;\r
    top: 5px;\r
\r
    cursor: pointer;\r
    opacity: 0.6;\r
    font-size: 24px;\r
}\r
\r
\r
\r
.text_pole {\r
    background-color: var(--black30a);\r
    color: var(--SmartThemeBodyColor);\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 5px;\r
    font-family: var(--mainFontFamily);\r
    padding: 3px 5px;\r
    width: 100%;\r
    margin: 5px 0;\r
    height: fit-content;\r
}\r
\r
\r
.masked-secret {\r
    -webkit-text-security: disc;\r
}\r
\r
select.text_pole {\r
    padding-right: 20px;\r
}\r
\r
\r
.chat_injections_list:empty {\r
    width: 100%;\r
    height: 100%;\r
}\r
\r
.chat_injections_list:empty::before {\r
    display: flex;\r
    align-items: center;\r
    justify-content: center;\r
    content: "No injections";\r
    font-weight: bolder;\r
    width: 100%;\r
    height: 100%;\r
    opacity: 0.8;\r
    min-height: 3rem;\r
}\r
\r
.template_parameters_list code {\r
    cursor: pointer;\r
}\r
\r
h3 {\r
    margin: 10px 0;\r
}\r
\r
#top-bar h3 {\r
    margin: 0;\r
    padding: 10px 0;\r
}\r
\r
#top-bar h4 {\r
    margin: 0;\r
    padding: 5px 0;\r
}\r
\r
input[type="file"] {\r
    display: none;\r
}\r
\r
#right-nav-panel-tabs {\r
    display: flex;\r
    align-items: center;\r
    gap: 5px;\r
    overflow: hidden;\r
    width: 100%;\r
}\r
\r
#rm_PinAndTabs {\r
    display: flex;\r
    align-items: center;\r
    flex-wrap: wrap;\r
    gap: 10px;\r
    padding-right: 5px;\r
}\r
\r
#chartokenwarning.menu_button {\r
    font-size: unset;\r
    height: fit-content;\r
    aspect-ratio: unset;\r
}\r
\r
\r
\r
\r
\r
.right_menu_button {\r
    display: block;\r
    cursor: pointer;\r
    text-align: center;\r
    margin-top: 0;\r
    padding: 1px;\r
    filter: brightness(75%);\r
    -webkit-transition: all var(--animation-duration-3x) ease-in-out;\r
    transition: all var(--animation-duration-3x) ease-in-out;\r
}\r
\r
.right_menu_button.active,\r
.right_menu_button:hover {\r
    filter: brightness(150%);\r
}\r
\r
#rm_button_characters,\r
#rm_button_panel_pin_div,\r
#lm_button_panel_pin_div,\r
#WI_button_panel_pin_div {\r
    font-size: 24px;\r
    display: inline;\r
    padding: 1px;\r
}\r
\r
#rm_button_panel_pin_div,\r
#lm_button_panel_pin_div,\r
#WI_button_panel_pin_div {\r
    opacity: 0.5;\r
    transition: var(--animation-duration-2x);\r
}\r
\r
#rm_button_panel_pin_div:hover,\r
#rm_button_panel_pin_div:has(:focus-visible),\r
#lm_button_panel_pin_div:hover,\r
#lm_button_panel_pin_div:has(:focus-visible),\r
#WI_button_panel_pin_div:hover,\r
#WI_button_panel_pin_div:has(:focus-visible) {\r
    opacity: 1;\r
}\r
\r
#lm_button_panel_pin_div {\r
    text-align: start;\r
}\r
\r
#rm_button_panel_pin,\r
#lm_button_panel_pin,\r
#WI_panel_pin {\r
    display: none;\r
}\r
\r
#rm_button_panel_pin:checked+label,\r
#lm_button_panel_pin:checked+label,\r
#WI_panel_pin:checked+label {\r
    display: inline;\r
}\r
\r
#rm_button_panel_pin:checked+label .checked,\r
#lm_button_panel_pin:checked+label .checked,\r
#WI_panel_pin:checked+label .checked {\r
    display: inline;\r
}\r
\r
#rm_button_panel_pin:checked+label .unchecked,\r
#lm_button_panel_pin:checked+label .unchecked,\r
#WI_panel_pin:checked+label .unchecked {\r
    display: none;\r
}\r
\r
#rm_button_panel_pin:not(:checked)+label .checked,\r
#lm_button_panel_pin:not(:checked)+label .checked,\r
#WI_panel_pin:not(:checked)+label .checked {\r
    display: none;\r
}\r
\r
#rm_button_panel_pin:not(:checked)+label .unchecked,\r
#lm_button_panel_pin:not(:checked)+label .unchecked,\r
#WI_panel_pin:not(:checked)+label .unchecked {\r
    display: inline;\r
}\r
\r
#rm_button_selected_ch {\r
    flex: 1;\r
    overflow: hidden;\r
    opacity: 0.5;\r
    padding: 1px;\r
}\r
\r
#rm_button_selected_ch:hover {\r
    opacity: 1;\r
}\r
\r
#rm_button_selected_ch h2 {\r
    cursor: pointer;\r
    text-overflow: ellipsis;\r
    overflow: hidden;\r
    text-align: left;\r
    white-space: nowrap;\r
    margin: 0;\r
    font-size: calc(var(--mainFontSize) * 1.25);\r
}\r
\r
#rm_button_selected_ch h2:empty {\r
    display: none;\r
}\r
\r
.selected-right-tab {\r
    filter: brightness(150%);\r
}\r
\r
#rm_print_characters_pagination {\r
    display: flex;\r
    flex-direction: row;\r
    gap: 5px;\r
    justify-content: center;\r
    align-items: center;\r
    flex-wrap: wrap;\r
    padding: 1px;\r
}\r
\r
#rm_print_characters_pagination .menu_button {\r
    margin: 0;\r
    padding: 4px 5px;\r
}\r
\r
.bulk_select_checkbox {\r
    align-self: center;\r
}\r
\r
#rm_print_characters_block .text_block {\r
    width: 100%;\r
    opacity: 0.5;\r
    margin: 0 auto 1px auto;\r
    padding: 5px;\r
}\r
\r
#rm_print_characters_block .empty_block {\r
    display: flex;\r
    flex-direction: column;\r
    gap: 10px;\r
    flex-wrap: wrap;\r
    text-align: center;\r
    justify-content: center;\r
    align-items: center;\r
}\r
\r
.hidden_block {\r
    cursor: default;\r
}\r
\r
#rm_print_characters_block .hidden_block p {\r
    display: inline;\r
}\r
\r
#rm_print_characters_block {\r
    overflow-y: auto;\r
    flex-grow: 1;\r
    display: flex;\r
    height: 100%;\r
    padding: 1px;\r
}\r
\r
#rm_print_characters_block .entity_block.useless {\r
    opacity: 0.25;\r
}\r
\r
#rm_ch_create_block {\r
    display: none;\r
    overflow-y: auto;\r
    height: 100%;\r
}\r
\r
#rm_extensions_block {\r
    overflow-y: auto;\r
}\r
\r
#rm_button_bar {\r
    display: flex;\r
    gap: 5px;\r
    align-items: center;\r
    flex-wrap: wrap;\r
}\r
\r
#rm_button_bar .menu_button {\r
    width: calc(var(--mainFontSize) * 1.7);\r
    aspect-ratio: 1;\r
    margin: 0;\r
}\r
\r
#rm_buttons_container {\r
    display: contents;\r
}\r
\r
#floatingPrompt,\r
#cfgConfig {\r
    overflow-y: auto;\r
    max-width: 90dvw;\r
    max-height: 90dvh;\r
    min-width: 100px;\r
    min-height: 100px;\r
    border-radius: 10px;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    position: fixed;\r
    padding: 10px;\r
    padding-top: 25px;\r
    display: none;\r
    flex-direction: column;\r
    box-shadow: 0 0 10px var(--black70a);\r
    z-index: 4000;\r
    left: 0;\r
    top: 0;\r
    margin: 0;\r
    right: unset;\r
    width: calc(((100dvw - var(--sheldWidth)) / 2) - 1px);\r
    height: unset;\r
\r
}\r
\r
#movingDivs>div {\r
    z-index: 4000;\r
}\r
\r
#left-nav-panel {\r
    z-index: 3000;\r
}\r
\r
.floating_prompt_radio_group,\r
.radio_group {\r
    display: flex;\r
    flex-direction: column;\r
    margin-top: 5px;\r
}\r
\r
#extension_floating_counter {\r
    font-weight: 600;\r
    color: var(--SmartThemeQuoteColor);\r
}\r
\r
.extension_token_counter {\r
    font-size: calc(var(--mainFontSize) * 0.875);\r
    width: 100%;\r
    text-align: right;\r
    margin-bottom: 5px;\r
}\r
\r
.floating_prompt_settings textarea {\r
    font-size: calc(var(--mainFontSize) * 0.9);\r
    line-height: 1.2;\r
}\r
\r
.floating_panel_close,\r
.floating_panel_maximize {\r
    height: 15px;\r
    aspect-ratio: 1 / 1;\r
    font-size: 20px;\r
    opacity: 0.5;\r
    transition: all var(--animation-duration-2x);\r
}\r
\r
.floating_panel_maximize:hover,\r
.floating_panel_close:hover {\r
    cursor: pointer;\r
    opacity: 1;\r
}\r
\r
.dragClose {\r
    height: 15px;\r
    aspect-ratio: 1 / 1;\r
    font-size: calc(var(--mainFontSize)*1.3);\r
    opacity: 0.5;\r
    transition: all var(--animation-duration-2x);\r
    filter: drop-shadow(0px 0px 2px black);\r
    text-shadow: none;\r
}\r
\r
.dragClose:hover {\r
    cursor: pointer;\r
    opacity: 1;\r
}\r
\r
#floatingPrompt .drag-grabber {\r
    position: unset;\r
}\r
\r
\r
\r
\r
select {\r
    -moz-appearance: none;\r
    -webkit-appearance: none;\r
    appearance: none;\r
    padding: 3px 5px;\r
    background-color: var(--black30a);\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 5px;\r
    margin-bottom: 5px;\r
    height: min-content;\r
    background-image: ;\r
    background-repeat: no-repeat;\r
    background-position: right 6px center;\r
    background-size: 8px 5px;\r
}\r
\r
select option {\r
\r
    background-color: var(--white50a);\r
    color: var(--black70a);\r
}\r
\r
select option:not(:checked) {\r
\r
    background-color: var(--black70a);\r
    color: var(--white70a);\r
}\r
\r
select option[disabled]:not(:checked) {\r
    color: var(--white30a);\r
}\r
\r
\r
\r
\r
#rm_api_block {\r
    overflow-y: auto;\r
}\r
\r
#rm_api_block h4 {\r
    margin-top: 0.75em;\r
    margin-bottom: 0.35em;\r
    font-size: calc(var(--mainFontSize) * 1.05);\r
}\r
\r
#rm_api_block form {\r
    padding: 4px 0;\r
}\r
\r
#rm_api_block .flex-container.flexFlowColumn {\r
    gap: 4px;\r
}\r
\r
.API-logo {\r
    margin: 0 auto;\r
    width: min-content;\r
    opacity: 0.5;\r
}\r
\r
.oobabooga_logo {\r
    margin: 5px auto;\r
    text-align: center;\r
}\r
\r
.menu_button[disabled],\r
.menu_button.disabled {\r
    filter: brightness(75%) grayscale(1);\r
    opacity: 0.5;\r
    cursor: inherit;\r
    pointer-events: none;\r
}\r
\r
.menu_button.toggleable {\r
    padding-left: 20px;\r
}\r
\r
.menu_button.toggleable.toggled {\r
    border-color: var(--active);\r
}\r
\r
.menu_button.toggleable:not(.toggled) {\r
    filter: brightness(80%);\r
}\r
\r
.menu_button.toggleable::before {\r
    font-family: "StarPort Symbols";\r
    margin-left: 10px;\r
    position: absolute;\r
    left: 0;\r
}\r
\r
.menu_button.toggleable.toggled::before {\r
    content: "\\f00c";\r
    color: var(--active);\r
}\r
\r
.menu_button.toggleable:not(.toggled)::before {\r
    content: "\\f00d";\r
    color: var(--fullred);\r
}\r
\r
.fav_on {\r
    color: var(--golden) !important;\r
}\r
\r
.world_set,\r
.toggleEnabled {\r
    color: var(--active) !important;\r
}\r
\r
.menu_button.togglable:not(.toggleEnabled) {\r
    color: var(--fullred);\r
}\r
\r
.displayBlock {\r
    display: block !important;\r
}\r
\r
.displayNone {\r
    display: none !important;\r
}\r
\r
.luker-char-bound-preset-badge {\r
    display: inline-flex;\r
    align-items: center;\r
    gap: 4px;\r
    margin-left: 5px;\r
    padding: 0 8px;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 8px;\r
    color: var(--SmartThemeQuoteColor);\r
    background: color-mix(in srgb, var(--SmartThemeQuoteColor) 12%, transparent);\r
    white-space: nowrap;\r
    font-size: calc(var(--mainFontSize) * 0.85);\r
}\r
\r
#api_url_text {\r
    display: block;\r
}\r
\r
\r
#custom_model_id {\r
    font-size: calc(var(--mainFontSize) * 0.95);\r
}\r
\r
.menu_button.api_button:hover {\r
    background-color: var(--active);\r
}\r
\r
.api-load-icon {\r
    font-size: 24px;\r
    display: none;\r
}\r
\r
#rm_characters_block {\r
    display: flex;\r
    overflow-y: hidden;\r
    flex-direction: column;\r
    height: 100%;\r
}\r
\r
#rm_characters_block .right_menu_button {\r
    padding-right: 15px;\r
}\r
\r
#rm_characters_topbar {\r
    display: flex;\r
    flex-direction: column;\r
}\r
\r
#rm_characters_topbar_buttons {\r
    margin-top: 0;\r
    margin-bottom: 10px;\r
    display: flex;\r
    flex-direction: row;\r
    align-items: baseline;\r
}\r
\r
#rm_characters_topbar_expander {\r
    flex-grow: 1;\r
}\r
\r
#charListFixedTop {\r
    padding: 5px;\r
}\r
\r
#form_character_search_form {\r
    display: flex;\r
    flex-direction: row;\r
    align-items: stretch;\r
    column-gap: 5px;\r
}\r
\r
#GroupFavDelOkBack .menu_button {\r
    margin: 0;\r
    height: fit-content;\r
    padding: 5px;\r
    border-radius: 5px;\r
    aspect-ratio: 1 / 1;\r
}\r
\r
#character_sort_order {\r
    flex: 1;\r
    border-radius: 5px;\r
    margin: 0;\r
    min-width: 75px;\r
}\r
\r
#character_search_bar {\r
    flex: 1;\r
    margin-bottom: 0;\r
}\r
\r
#rm_button_search {\r
    font-size: 1.1em;\r
    margin: 0 2px;\r
}\r
\r
#persona_search_bar {\r
    min-width: 80px;\r
}\r
\r
#persona_sort_order {\r
    max-width: 4em;\r
}\r
\r
#persona-management-block .paginationjs-nav {\r
    width: max-content;\r
}\r
\r
#persona-management-block .avatar_container_states .menu_button {\r
    padding: 3px 5px;\r
    pointer-events: initial;\r
}\r
\r
#persona_controls .persona_name {\r
    text-overflow: ellipsis;\r
    overflow: hidden;\r
    text-align: left;\r
    white-space: nowrap;\r
    font-size: calc(var(--mainFontSize) * 1.25);\r
    opacity: 0.5;\r
}\r
\r
#persona_connections_buttons {\r
    margin-bottom: 5px;\r
}\r
\r
input[type=search]::-webkit-search-cancel-button {\r
    -webkit-appearance: none;\r
    height: 1em;\r
    width: 1em;\r
    border-radius: 50em;\r
    background-color: var(--SmartThemeBodyColor);\r
    mask:  no-repeat 50% 50%;\r
    background-size: contain;\r
    opacity: 0;\r
    pointer-events: none;\r
    cursor: pointer;\r
}\r
\r
input[type=search]:focus::-webkit-search-cancel-button {\r
    opacity: .5;\r
    pointer-events: all;\r
}\r
\r
.bogus_folder_select,\r
.character_select {\r
    display: flex;\r
    flex-direction: row;\r
    align-items: center;\r
    padding: 5px;\r
    border-radius: 10px;\r
    cursor: pointer;\r
    margin-bottom: 1px;\r
}\r
\r
.character_select.inline_avatar,\r
.missing-avatar.inline_avatar {\r
    padding: unset;\r
    border-radius: var(--avatar-base-border-radius-round);\r
    font-size: 20px;\r
}\r
\r
\r
\r
.ch_name {\r
    font-weight: bolder;\r
}\r
\r
.character_name_block {\r
    display: flex;\r
    align-items: baseline;\r
    flex-direction: row;\r
    gap: 5px;\r
    margin-bottom: 6px;\r
}\r
\r
.character_name_block_sub_line {\r
    position: absolute;\r
    right: 0px;\r
    top: calc(var(--mainFontSize) + 2px);\r
    font-size: calc(var(--mainFontSize) * 0.6);\r
    color: var(--grey7070a);\r
}\r
\r
.character_name_block .ch_add_placeholder {\r
    display: none;\r
}\r
\r
.ch_avatar_url {\r
    font-style: italic;\r
}\r
\r
.bogus_folder_select .avatar,\r
.character_select .avatar {\r
    align-self: center;\r
}\r
\r
.ch_description {\r
    font-size: calc(var(--mainFontSize) * 0.8);\r
    white-space: nowrap;\r
    text-overflow: ellipsis;\r
    overflow: hidden;\r
    width: 100%;\r
    margin-top: -5px;\r
}\r
\r
.mes_block .ch_name {\r
    max-width: 100%;\r
    min-height: 22px;\r
    align-items: flex-start;\r
}\r
\r
\r
#rm_print_characters_block .character_select_container,\r
#rm_print_characters_block .group_select_container {\r
    position: relative;\r
}\r
\r
.character_name_block .ch_name,\r
.avatar-container .ch_name {\r
    flex: 1 1 auto;\r
    white-space: nowrap;\r
    overflow: hidden;\r
    text-wrap: nowrap;\r
    text-overflow: ellipsis;\r
    display: block;\r
}\r
\r
.avatar-container .ch_additional_info,\r
.character_name_block .character_version {\r
    text-overflow: ellipsis;\r
    overflow: hidden;\r
    text-wrap: nowrap;\r
    max-width: 50%;\r
}\r
\r
#rm_print_characters_block .character_name_block> :last-child {\r
    flex: 0 100000 auto;\r
\r
    overflow: hidden;\r
    text-wrap: nowrap;\r
    text-overflow: ellipsis;\r
}\r
\r
.bogus_folder_select:hover,\r
.character_select:hover,\r
.avatar-container:hover {\r
    background-color: var(--white30a);\r
}\r
\r
\r
\r
#bg_menu {\r
    cursor: pointer;\r
    position: fixed;\r
    z-index: 3001;\r
}\r
\r
.bg_list {\r
    display: flex;\r
    flex-wrap: wrap;\r
    width: calc(var(--sheldWidth) - 15px);\r
    max-width: 100vw;\r
    max-width: 100dvw;\r
    justify-content: space-evenly;\r
}\r
\r
.input-file {\r
    display: flex;\r
    justify-content: center;\r
    align-items: center;\r
    height: 100%;\r
}\r
\r
\r
#form_create {\r
    display: flex;\r
    flex-direction: column;\r
    height: 100%;\r
    overflow-y: auto;\r
    padding: 0 2px;\r
}\r
\r
.avatar_div {\r
    display: flex;\r
    width: 100%;\r
    flex-wrap: wrap;\r
    margin-top: 0px;\r
    align-items: center;\r
}\r
\r
#avatar-and-name-block {\r
    justify-content: space-between;\r
    display: flex;\r
    flex-wrap: wrap;\r
}\r
\r
.ch_fav_icon {\r
    filter: drop-shadow(1px 1px 2px black);\r
    color: var(--golden);\r
    font-size: 14px;\r
    order: -1;\r
    margin-left: -75px;\r
    padding-right: 54px;\r
    margin-top: 3px;\r
    position: relative;\r
}\r
\r
#rm_group_top_bar:not(:has(#rm_group_activation_strategy option[value="0"]:checked)) label:has(#rm_group_allow_self_responses) {\r
    display: none;\r
}\r
\r
.group_member .queue_position:not(:empty)::before {\r
    content: "#";\r
}\r
\r
.group_member .queue_position {\r
    margin-right: 0.75rem;\r
    font-size: calc(var(--mainFontSize) * 0.9);\r
}\r
\r
.group_member.is_queued {\r
    outline: 2px solid var(--golden);\r
}\r
\r
.group_member.is_active {\r
    outline: 2px solid var(--active);\r
}\r
\r
.character_select.is_fav .avatar,\r
.group_select.is_fav .avatar,\r
.group_member.is_fav .avatar,\r
.avatar.is_fav {\r
    outline: 2px solid var(--golden);\r
}\r
\r
.character_select.is_fav .ch_name,\r
.group_select.is_fav .ch_name,\r
.group_member.is_fav .ch_name {\r
    color: var(--golden);\r
}\r
\r
.avatar.is_active {\r
    outline: 2px solid var(--active);\r
}\r
\r
#fav_chara_wrap {\r
    display: flex;\r
    margin: 5px 0px;\r
}\r
\r
#fav_chara {\r
    border: none;\r
    font-size: var(--mainFontSize);\r
    display: flex;\r
}\r
\r
#name_div {\r
    width: 100%;\r
}\r
\r
#create_button {\r
    display: none;\r
}\r
\r
.suggested_replies {\r
    display: none;\r
}\r
\r
.last_mes .suggested_replies {\r
    display: flex;\r
    flex-direction: column;\r
    gap: 5px;\r
    margin-bottom: 5px;\r
}\r
\r
.suggested_reply {\r
    display: flex;\r
    padding: 5px;\r
    margin-right: 5px;\r
    border-radius: 5px;\r
    font-weight: 500;\r
    color: var(--SmartThemeQuoteColor);\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 10px;\r
    cursor: pointer;\r
    transition: var(--animation-duration-2x);\r
}\r
\r
.avatar-container {\r
    position: relative;\r
    display: flex;\r
    flex-direction: row;\r
    align-items: flex-start;\r
    gap: 5px;\r
    margin: 1px;\r
    padding: 5px;\r
    border-radius: 10px;\r
    cursor: pointer;\r
    margin-bottom: 1px;\r
    width: 100%;\r
    outline: var(--avatar-base-border-radius) solid transparent;\r
    border: var(--avatar-base-border-radius) solid transparent;\r
}\r
\r
.avatar-container .character_select_container {\r
    flex-grow: 1;\r
}\r
\r
grammarly-extension {\r
    z-index: 35;\r
}\r
\r
.avatar_div .avatar {\r
\r
    display: flex;\r
    justify-content: center;\r
    align-items: center;\r
    align-self: center !important;\r
    width: 100%;\r
    height: 100%;\r
\r
    margin: 10px;\r
}\r
\r
#avatar_controls {\r
    height: 100%;\r
    width: 100%;\r
    flex-grow: 1;\r
    justify-content: flex-end;\r
    flex-flow: column;\r
    padding: 5px 5px 10px 0;\r
}\r
\r
#description_div,\r
#first_message_div {\r
    display: flex;\r
    align-items: center;\r
}\r
\r
#creators_notes_div {\r
    align-items: baseline;\r
}\r
\r
#creator_notes_spoiler:empty,\r
#creator_notes_empty,\r
#creators_note_desc_hidden {\r
    display: none;\r
}\r
\r
#creator_notes_spoiler:empty~#creator_notes_empty {\r
    display: flex;\r
    justify-content: center;\r
    align-items: center;\r
    width: 100%;\r
    height: 100%;\r
    font-size: calc(var(--mainFontSize) * 0.9);\r
    color: var(--SmartThemeEmColor);\r
}\r
\r
.alternate_greeting details {\r
    padding: 2px;\r
}\r
\r
.alternate_greeting:first-of-type .move_up_alternate_greeting,\r
.alternate_greeting:last-of-type .move_down_alternate_greeting {\r
    filter: brightness(75%) grayscale(1);\r
    opacity: 0.5;\r
    pointer-events: none;\r
}\r
\r
.alternate_greeting summary {\r
    list-style-position: outside;\r
    margin-left: 1em;\r
    padding-left: 5px;\r
}\r
\r
.alternate_greeting textarea {\r
    field-sizing: content;\r
    max-height: 50dvh;\r
}\r
\r
.alternate_greeting summary::marker,\r
.alternate_greeting summary strong {\r
    cursor: pointer;\r
}\r
\r
.buttons_block {\r
    display: flex;\r
    flex: 1;\r
    gap: 5px;\r
    align-items: center;\r
    justify-content: end;\r
    flex-wrap: wrap;\r
}\r
\r
.buttons_block .menu_button {\r
    display: flex;\r
    justify-content: center;\r
    align-items: center;\r
    padding: 5px;\r
    margin: 0;\r
    filter: grayscale(0.5);\r
}\r
\r
.red_button,\r
.redWarningBG {\r
    background-color: var(--crimson70a) !important;\r
}\r
\r
.red_button:hover,\r
.redWarningBG:hover {\r
    background-color: var(--fullred) !important;\r
}\r
\r
#result_info {\r
    font-size: calc(var(--mainFontSize) * 0.9);\r
    display: flex;\r
    align-items: center;\r
    gap: 6px;\r
    padding: 1px 3px;\r
}\r
\r
#result_info_text {\r
    display: flex;\r
    flex-direction: column;\r
    line-height: 0.9;\r
    text-align: right;\r
}\r
\r
#result_info .right_menu_button {\r
    padding: 4px;\r
}\r
\r
\r
\r
#bulk_tag_popup,\r
#dialogue_popup {\r
    width: 500px;\r
    max-width: 90vw;\r
    max-width: 90dvw;\r
    position: absolute;\r
    z-index: 9999;\r
    margin-left: auto;\r
    margin-right: auto;\r
    left: 0;\r
    right: 0;\r
    top: 50%;\r
    transform: translateY(-50%);\r
    text-align: center;\r
    box-shadow: 0px 0px 14px var(--black70a);\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    padding: 4px;\r
    background-color: var(--SmartThemeBlurTintColor);\r
    border-radius: 10px;\r
    max-height: 90vh;\r
    max-height: 90dvh;\r
    display: flex;\r
    flex-direction: column;\r
    overflow-y: hidden;\r
    overflow-x: hidden;\r
}\r
\r
.rm_stat_block {\r
    display: flex;\r
    justify-content: space-between;\r
}\r
\r
.large_dialogue_popup {\r
    height: 90vh !important;\r
    height: 90dvh !important;\r
    max-width: 90vw !important;\r
    max-width: 90dvw !important;\r
}\r
\r
.wide_dialogue_popup {\r
\r
\r
\r
    min-width: var(--sheldWidth);\r
}\r
\r
.wider_dialogue_popup {\r
    min-width: 750px;\r
    max-width: 90%;\r
}\r
\r
\r
@media (max-width: calc(750px / 0.9)) {\r
    .wider_dialogue_popup {\r
        min-width: 90%;\r
    }\r
}\r
\r
.transparent_dialogue_popup {\r
    background-color: transparent;\r
    box-shadow: none;\r
    border: none;\r
}\r
\r
.transparent_dialogue_popup:focus-visible {\r
    outline: none;\r
}\r
\r
#dialogue_popup .horizontal_scrolling_dialogue_popup {\r
    overflow-x: unset !important;\r
}\r
\r
#dialogue_popup .vertical_scrolling_dialogue_popup {\r
    overflow-y: unset !important;\r
}\r
\r
#bulk_tag_popup_holder,\r
#dialogue_popup_holder {\r
    display: flex;\r
    flex-direction: column;\r
    height: 100%;\r
    overflow-y: hidden;\r
    padding: 0 10px;\r
}\r
\r
#dialogue_popup_text {\r
    flex-grow: 1;\r
    overflow-y: auto;\r
    height: 100%;\r
}\r
\r
#dialogue_popup_controls {\r
    margin-top: 10px;\r
    display: flex;\r
    align-self: center;\r
    gap: 20px;\r
}\r
\r
#bulk_tag_popup_reset,\r
#bulk_tag_popup_remove_mutual,\r
#dialogue_popup_ok {\r
    background-color: var(--crimson70a);\r
    cursor: pointer;\r
}\r
\r
#bulk_tag_popup_reset:hover,\r
#bulk_tag_popup_remove_mutual:hover,\r
#dialogue_popup_ok:hover {\r
    background-color: var(--crimson-hover);\r
}\r
\r
#bulk_tags_avatars_block {\r
    max-height: 70vh;\r
}\r
\r
#dialogue_popup_input {\r
    margin: 10px 0 0 0;\r
    width: 100%;\r
}\r
\r
#bulk_tag_popup_cancel,\r
#dialogue_popup_cancel {\r
    cursor: pointer;\r
}\r
\r
#dialogue_del_mes {\r
    width: 100%;\r
    margin-left: auto;\r
    margin-right: auto;\r
    margin-top: 4px;\r
    text-align: center;\r
    padding: 0;\r
    height: min-content;\r
}\r
\r
#dialogue_del_mes_ok {\r
\r
    display: inline-block;\r
    background-color: var(--crimson70a);\r
    cursor: pointer;\r
}\r
\r
#dialogue_del_mes_cancel {\r
    display: inline-block;\r
    cursor: pointer;\r
}\r
\r
.menu_button {\r
    color: var(--SmartThemeBodyColor);\r
    filter: grayscale(0.5);\r
    background-color: var(--SmartThemeBlurTintColor);\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 5px;\r
    padding: 3px 5px;\r
    width: fit-content;\r
    cursor: pointer;\r
    margin: 5px 0;\r
    transition: var(--animation-duration-2x);\r
    display: flex;\r
    align-items: center;\r
    justify-content: center;\r
    text-align: center;\r
}\r
\r
.menu_button.fa-fw {\r
\r
    min-width: calc(1.25em + 12px);\r
}\r
\r
.menu_button:not(.disabled):not([disabled]):hover,\r
.menu_button:not(.disabled):not([disabled]).active {\r
    background-color: var(--white30a);\r
}\r
\r
#dialogue_del_mes .menu_button {\r
    margin-left: 25px;\r
    margin-right: 25px;\r
}\r
\r
#shadow_popup {\r
    backdrop-filter: var(--SmartThemeBackdropFilter2x);\r
    -webkit-backdrop-filter: var(--SmartThemeBackdropFilter2x);\r
    background-color: var(--black30a);\r
    display: none;\r
    opacity: 0.0;\r
    position: absolute;\r
    width: 100%;\r
    height: 100vh;\r
    height: 100dvh;\r
    z-index: 9999;\r
    top: 0;\r
}\r
\r
#bgtest {\r
    display: none;\r
    width: 100vw;\r
    width: 100dvw;\r
    height: 100vh;\r
    height: 100dvh;\r
    position: absolute;\r
    z-index: -100;\r
    background-color: red;\r
}\r
\r
.prompt_order {\r
    display: flex;\r
    flex-direction: column;\r
    align-items: center;\r
    justify-content: center;\r
    gap: 5px;\r
    width: 100%;\r
    padding: 5px;\r
}\r
\r
.prompt_order>div {\r
    padding: 5px;\r
    padding-left: 30px;\r
    width: 100%;\r
    border-radius: 5px;\r
    color: var(--SmartThemeBodyColor);\r
    background-color: var(--black30a);\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    cursor: grab;\r
    transition: background-color var(--animation-duration-2x) ease-in-out;\r
    position: relative;\r
    user-select: none;\r
    display: flex;\r
    align-items: center;\r
    justify-content: space-between;\r
    column-gap: 10px;\r
}\r
\r
.prompt_order>div>span:first-child {\r
    flex-grow: 1;\r
}\r
\r
.prompt_order:not(.ui-sortable-disabled)>div:hover {\r
    background-color: var(--SmartThemeBorderColor);\r
}\r
\r
.prompt_order>div::after {\r
    content: "☰";\r
    left: 8px;\r
    position: absolute;\r
}\r
\r
.prompt_order .disabled {\r
    opacity: 0.5;\r
    filter: grayscale(0.5);\r
}\r
\r
.ui-sortable-disabled,\r
.prompt_order.ui-sortable-disabled>div {\r
    cursor: not-allowed;\r
}\r
\r
.prompt_order .toggle_button {\r
    padding-right: 0;\r
}\r
\r
.prompt_order .toggle_button::after {\r
    content: '☑';\r
}\r
\r
.prompt_order .disabled .toggle_button::after {\r
    content: '☐';\r
}\r
\r
\r
.online_status {\r
    opacity: 0.85;\r
    margin-top: 4px;\r
    margin-bottom: 12px;\r
    display: flex;\r
    align-items: center;\r
    gap: 8px;\r
    padding: 6px 10px;\r
    border-radius: 8px;\r
    background: color-mix(in srgb, var(--SmartThemeBlurTintColor) 60%, transparent);\r
    border: 1px solid color-mix(in srgb, var(--SmartThemeBorderColor) 40%, transparent);\r
    font-size: calc(var(--mainFontSize) * 0.9);\r
}\r
\r
.online_status_indicator.success {\r
    background-color: #22c55e;\r
    box-shadow: 0 0 6px rgba(34, 197, 94, 0.4);\r
}\r
\r
.online_status_indicator {\r
    border-radius: 100%;\r
    width: 10px;\r
    height: 10px;\r
    min-width: 10px;\r
    background-color: #ef4444;\r
    box-shadow: 0 0 6px rgba(239, 68, 68, 0.4);\r
    display: inline-block;\r
    transition: background-color var(--animation-duration-2x), box-shadow var(--animation-duration-2x);\r
}\r
\r
.online_status_text {\r
    margin-left: 0;\r
    display: inline-block;\r
}\r
\r
#horde_model {\r
    height: 150px;\r
}\r
\r
.horde_model_title {\r
    display: flex;\r
    flex-direction: row;\r
    align-items: center;\r
    column-gap: 20px;\r
}\r
\r
.horde-model-description {\r
    -webkit-line-clamp: 3;\r
    line-clamp: 3;\r
    font-size: 0.9em;\r
    overflow: hidden;\r
    text-overflow: ellipsis;\r
}\r
\r
.drag-handle {\r
    cursor: grab;\r
\r
    user-select: none;\r
}\r
\r
#form_rename_chat {\r
    display: flex;\r
    align-items: center;\r
    flex: 1;\r
    opacity: 0.8;\r
    gap: 5px;\r
}\r
\r
\r
\r
\r
#debug-export-btn {\r
    width: auto;\r
    min-width: max-content;\r
    max-width: 100%;\r
    white-space: nowrap;\r
    display: inline-flex;\r
    writing-mode: horizontal-tb;\r
    text-orientation: mixed;\r
    gap: 0.35em;\r
}\r
\r
#account_controls #debug-export-btn {\r
    flex: 0 0 auto;\r
}\r
\r
#dialogue_del_mes {\r
    display: none;\r
}\r
\r
.for_checkbox {\r
    display: block;\r
}\r
\r
input[type='checkbox'] {\r
    -webkit-appearance: none;\r
    -moz-appearance: none;\r
    appearance: none;\r
    outline: 1px solid var(--grey5020a);\r
    position: relative;\r
    width: var(--mainFontSize);\r
    height: var(--mainFontSize);\r
    overflow: hidden;\r
    border-radius: 3px;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    background-color: var(--SmartThemeBodyColor);\r
    box-shadow: inset 0 0 2px 0 var(--SmartThemeShadowColor);\r
    cursor: pointer;\r
    transform: translateY(-0.075em);\r
    flex-shrink: 0;\r
    place-content: center;\r
    filter: brightness(1.2);\r
    display: grid;\r
}\r
\r
input[type="checkbox"]::before {\r
    content: "";\r
    width: 0.65em;\r
    height: 0.65em;\r
    transform: scale(0);\r
    transition: var(--animation-duration) transform ease-in-out;\r
    box-shadow: inset 1em 1em var(--SmartThemeCheckboxTickColor);\r
    transform-origin: bottom left;\r
    clip-path: polygon(14% 44%, 0 65%, 50% 100%, 100% 16%, 80% 0%, 43% 62%);\r
}\r
\r
input[type="checkbox"]:checked::before {\r
    transform: scale(1);\r
}\r
\r
input[type="checkbox"]:disabled {\r
    color: grey;\r
    cursor: not-allowed;\r
}\r
\r
input[type='checkbox'].del_checkbox {\r
    display: none;\r
    opacity: 0.7;\r
    margin-top: 12px;\r
    margin-right: 12px;\r
}\r
\r
\r
#user_avatar_block {\r
    display: flex;\r
    flex-wrap: wrap;\r
    justify-content: space-around;\r
    padding: 1px;\r
}\r
\r
.avatar-container .avatar {\r
    cursor: pointer;\r
    border-radius: var(--avatar-base-border-radius-round);\r
    align-self: center;\r
    outline: var(--avatar-base-border-radius) solid transparent;\r
    flex: unset;\r
}\r
\r
.avatar-container.selected {\r
    border: var(--avatar-base-border-radius) solid rgba(255, 255, 255, 0.7);\r
}\r
\r
.avatar-container.default_persona .avatar {\r
    outline: var(--avatar-base-border-radius) solid var(--golden);\r
}\r
\r
.avatar-container .avatar_state .fa-lock {\r
    color: var(--active);\r
}\r
\r
.avatar-container:not(.locked_to_chat) .locked_to_chat_label {\r
    display: none;\r
}\r
\r
.avatar-container:not(.locked_to_character) .locked_to_character_label {\r
    display: none;\r
}\r
\r
#lock_persona_default.locked i.icon {\r
    color: var(--golden);\r
}\r
\r
#lock_user_name.locked .icon,\r
.avatar-container.locked_to_chat .locked_to_chat_label .icon {\r
    color: var(--SmartThemeQuoteColor);\r
}\r
\r
#lock_persona_to_char.locked .icon,\r
.avatar-container.locked_to_character .locked_to_character_label .icon {\r
    color: var(--active);\r
}\r
\r
#lock_user_name.locked {\r
    border-color: color-mix(in srgb, var(--SmartThemeQuoteColor) 50%, var(--SmartThemeBorderColor));\r
}\r
\r
#lock_persona_to_char.locked {\r
    border-color: color-mix(in srgb, var(--active) 50%, var(--SmartThemeBorderColor));\r
}\r
\r
#user_avatar_block .avatar_upload {\r
    cursor: pointer;\r
    width: 60px;\r
    height: 60px;\r
    background: var(--grey30);\r
    border-radius: 100%;\r
    display: flex;\r
    justify-content: center;\r
    align-items: center;\r
    font-size: 3rem;\r
}\r
\r
#form_upload_avatar {\r
    display: none !important;\r
}\r
\r
.range-block {\r
    height: min-content;\r
    display: flex;\r
    flex-wrap: wrap;\r
    align-items: center;\r
    margin-bottom: 5px;\r
    justify-content: space-between;\r
}\r
\r
.range-block-title {\r
    margin: 0;\r
    padding: 0;\r
    width: 100%;\r
    text-align: center;\r
\r
}\r
\r
.range-block-counter {\r
    margin-left: 5px;\r
\r
\r
    font-size: calc(var(--mainFontSize) * 0.95);\r
    color: var(--SmartThemeBodyColor);\r
    flex: 1;\r
    gap: 5px;\r
    display: flex;\r
}\r
\r
.toggle-description {\r
    width: max-content;\r
    margin-left: 5px;\r
    margin-right: 15px;\r
    font-size: calc(var(--mainFontSize) * 0.85);\r
    color: var(--SmartThemeEmColor);\r
    text-align: center;\r
}\r
\r
.range-block-counter input {\r
    display: block;\r
    cursor: text;\r
    background-color: var(--black30a);\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 5px;\r
    padding: 2px;\r
    flex: 1;\r
    text-align: center;\r
    width: 75px;\r
}\r
\r
.neo-range-input {\r
    display: block;\r
    cursor: text;\r
    background-color: var(--black30a);\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 0 0 5px 5px;\r
    padding: 2px;\r
    padding-left: 1em;\r
    padding-top: 5px;\r
    text-align: center;\r
    width: 100%;\r
}\r
\r
.neo-range-slider {\r
    -webkit-appearance: none !important;\r
    appearance: none !important;\r
    margin: 0 !important;\r
    margin-top: 7px !important;\r
    padding: 0 !important;\r
    width: 100% !important;\r
    height: 5px !important;\r
    background: var(--SmartThemeBodyColor) !important;\r
    border-radius: 7px 7px 0 0 !important;\r
    background-size: 70% 100% !important;\r
    background-repeat: no-repeat !important;\r
    box-shadow: inset 0 0 2px var(--black50a) !important;\r
    cursor: ew-resize !important;\r
    filter: brightness(0.75)\r
}\r
\r
\r
.drawer-content.openDrawer .neo-range-slider {\r
    z-index: 1;\r
}\r
\r
.neo-range-slider:hover,\r
input[type="range"]:hover {\r
    filter: brightness(1.25);\r
}\r
\r
.neo-range-slider:focus-visible,\r
input[type="range"]:focus-visible {\r
    outline: 1px solid var(--interactable-outline-color);\r
}\r
\r
.range-block-range {\r
    margin: 0;\r
    flex: 5;\r
}\r
\r
input[type="range"] {\r
    -webkit-appearance: none;\r
    appearance: none;\r
    margin: 0;\r
    padding: 0;\r
    width: 100%;\r
    height: 5px;\r
    background: var(--SmartThemeBodyColor);\r
    border-radius: 15px;\r
    background-size: 70% 100%;\r
    background-repeat: no-repeat;\r
    box-shadow: inset 0 0 2px black;\r
    cursor: ew-resize;\r
    transition: all var(--animation-duration-2x) ease-in-out;\r
    filter: brightness(0.75);\r
}\r
\r
input[type="range"]::-webkit-slider-thumb {\r
    -webkit-appearance: none;\r
    position: relative;\r
\r
    -webkit-appearance: none;\r
    height: 15px;\r
    width: 15px;\r
    border-radius: 50%;\r
    background: var(--SmartThemeCheckboxTickColor);\r
    border: 2px solid var(--SmartThemeBodyColor);\r
}\r
\r
.doubleRangeContainer {\r
    display: flex;\r
    --markerWidth: 15px;\r
    container-type: inline-size;\r
    container-name: doubleRangeContainer;\r
\r
    >.doubleRangeInputContainer {\r
        flex: 0 0 50%;\r
        overflow: hidden;\r
        position: relative;\r
\r
        >datalist {\r
            display: flex;\r
            flex-direction: row;\r
            justify-content: space-between;\r
            font-size: x-small;\r
\r
            >option {\r
                flex: 0 0 0;\r
                width: 0;\r
                display: flex;\r
                justify-content: center;\r
            }\r
        }\r
\r
        @container doubleRangeContainer (max-width: 200px) {\r
            >datalist {\r
                height: 2.5em;\r
            }\r
\r
            &:nth-child(1)>datalist>option {\r
                transform: rotate(-45deg);\r
                transform-origin: bottom right;\r
            }\r
\r
            &:nth-child(2)>datalist>option {\r
                transform: rotate(45deg);\r
                transform-origin: bottom left;\r
            }\r
        }\r
\r
        >input::-webkit-slider-thumb {\r
            z-index: 2;\r
        }\r
\r
        &:after {\r
\r
            --shift: 2px;\r
\r
            --inputWidth: calc(100% - 1em);\r
\r
            --inputPadding: calc(max(20px, var(--inputWidth) * 0.2));\r
\r
            --rangeWidth: calc(var(--inputWidth) - var(--inputPadding) - var(--markerWidth));\r
\r
            --zeroOffset: calc(var(--inputPadding) + var(--markerWidth) / 2);\r
            content: '';\r
            position: absolute;\r
            top: 11px;\r
            width: calc(var(--value) / 2 * var(--rangeWidth) + var(--zeroOffset) + var(--shift));\r
            height: 5px;\r
            background-color: var(--SmartThemeQuoteColor);\r
            box-shadow: inset 0 0 2px black;\r
        }\r
\r
        &:nth-child(1) {\r
            --value: 0;\r
            padding-left: 1em;\r
\r
            >input {\r
                direction: rtl;\r
                position: relative;\r
                padding-right: max(20px, 20%);\r
            }\r
\r
            >datalist {\r
                direction: rtl;\r
                padding-right: calc(var(--markerWidth)/2 + max(20px, 20%));\r
                padding-left: calc(var(--markerWidth)/2 - 2px);\r
            }\r
\r
            &:after {\r
                right: -2px;\r
            }\r
        }\r
\r
        &:nth-child(2) {\r
            --value: 0;\r
            padding-right: 1em;\r
\r
            >input {\r
                position: relative;\r
                padding-left: max(20px, 20%);\r
            }\r
\r
            >datalist {\r
                padding-left: calc(var(--markerWidth)/2 + max(20px, 20%));\r
                padding-right: calc(var(--markerWidth)/2 - 2px);\r
            }\r
\r
            &:after {\r
                left: -2px;\r
            }\r
        }\r
    }\r
}\r
\r
\r
\r
.note-link-span {\r
    color: var(--SmartThemeQuoteColor);\r
    display: inline-block;\r
    opacity: 0.5;\r
    margin: 0 5px;\r
    text-align: center;\r
\r
    transition: all var(--animation-duration-2x);\r
}\r
\r
.topRightInset {\r
    position: absolute;\r
    top: 6px;\r
    right: 23px;\r
}\r
\r
.note-link-span:hover,\r
.note-link-span-lrg:hover {\r
    opacity: 1;\r
}\r
\r
.nice-link {\r
    color: var(--SmartThemeBodyColor);\r
    opacity: 0.5;\r
    font-weight: 400;\r
    text-decoration: none;\r
    border-bottom: 2px dashed red;\r
    transition: var(--animation-duration-2x);\r
}\r
\r
.whitespacenowrap {\r
    white-space: nowrap;\r
}\r
\r
#chartokenwarning a {\r
    color: var(--SmartThemeBodyColor);\r
}\r
\r
#char-management-dropdown {\r
    height: auto;\r
    margin-bottom: 0;\r
}\r
\r
#tagInput {\r
    height: 26px;\r
    margin-bottom: 0;\r
}\r
\r
.nice-link:hover {\r
    opacity: 1;\r
}\r
\r
.mes_buttons,\r
.extraMesButtons {\r
\r
    position: relative;\r
    display: flex;\r
    gap: 4px;\r
    flex-wrap: nowrap;\r
    justify-content: flex-end;\r
    transition: all var(--animation-duration-2x);\r
    overflow-x: hidden;\r
    padding: 1px;\r
}\r
\r
.extraMesButtons {\r
    display: none;\r
}\r
\r
.mes_button,\r
.extraMesButtons>div {\r
    cursor: pointer;\r
    transition: opacity var(--animation-duration-2x) ease-in-out;\r
    filter: drop-shadow(0px 0px 2px black);\r
    opacity: 0.3;\r
    padding: 1px 3px;\r
}\r
\r
.mes_button:hover,\r
.extraMesButtons>div:hover {\r
    opacity: 1;\r
}\r
\r
.mes_bookmark {\r
    display: none;\r
}\r
\r
.mes:not([bookmark_link='']) .mes_bookmark {\r
    display: inline-block;\r
}\r
\r
.mes:not([bookmark_link='']) .mes_create_bookmark {\r
    display: none;\r
}\r
\r
.mes_edit_buttons {\r
    display: none;\r
    flex-direction: row;\r
    column-gap: 5px;\r
    float: right;\r
    cursor: pointer;\r
    padding-bottom: 5px;\r
    filter: drop-shadow(0px 0px 2px black);\r
    transition: var(--animation-duration-2x) ease-in-out;\r
}\r
\r
.mes_reasoning_actions {\r
    margin: 0;\r
    margin-top: 0.5em;\r
    margin-bottom: 0.5em;\r
}\r
\r
.mes_edit_buttons .menu_button,\r
.mes_reasoning_actions .edit_button {\r
    opacity: 0.5;\r
    padding: 0px;\r
    font-size: 1rem;\r
    height: 2rem;\r
    margin-top: 0;\r
    margin-bottom: 0;\r
    aspect-ratio: 1 / 1;\r
    display: flex;\r
    justify-content: center;\r
    align-items: center;\r
}\r
\r
.mes_reasoning_actions .edit_button {\r
    opacity: 1;\r
    filter: brightness(0.7);\r
}\r
\r
.mes_reasoning_edit_cancel,\r
.mes_edit_cancel.menu_button {\r
    background-color: var(--crimson70a);\r
}\r
\r
.mes_reasoning_edit_done,\r
.mes_edit_done.menu_button {\r
    background-color: var(--okGreen70a);\r
}\r
\r
.mes_edit_buttons .menu_button:hover {\r
    opacity: 1;\r
}\r
\r
.reasoning_edit_textarea,\r
.edit_textarea {\r
    padding: 5px;\r
    margin: 0;\r
    outline: none;\r
    background-color: var(--black50a);\r
    line-height: calc(var(--mainFontSize) + .25rem);\r
    max-height: 75vh;\r
    max-height: 75dvh;\r
    field-sizing: content;\r
}\r
\r
body:is([data-generating="true"], [data-swiping="true"]) :is(\r
    #send_but,\r
    #mes_continue,\r
    #mes_impersonate,\r
    #chat .last_mes .mes_buttons,\r
    #chat .last_mes .mes_reasoning_actions) {\r
    display: none;\r
}\r
\r
#anchor_order {\r
    margin-bottom: 15px;\r
}\r
\r
#anchor_checkbox,\r
#power-user-option-checkboxes {\r
    display: flex;\r
    flex-direction: column;\r
    flex-grow: 1;\r
}\r
\r
#anchor_checkbox label,\r
#power-user-option-checkboxes label,\r
.checkbox_label,\r
.auto_continue_settings_block {\r
    display: flex;\r
    flex-direction: row;\r
    column-gap: 5px;\r
    align-items: baseline;\r
}\r
\r
.auto_continue_settings_block {\r
    margin-top: 10px;\r
}\r
\r
.auto_continue_settings_block label {\r
    flex: 1;\r
    display: flex;\r
    flex-direction: column;\r
}\r
\r
#shadow_character_popup {\r
    backdrop-filter: var(--SmartThemeBackdropFilter);\r
    background-color: var(--black70a);\r
    -webkit-backdrop-filter: var(--SmartThemeBackdropFilter);\r
    display: none;\r
    opacity: 1.0;\r
    position: absolute;\r
    width: 100%;\r
    height: 100vh;\r
    height: 100dvh;\r
    z-index: 2058;\r
}\r
\r
#character_popup {\r
    display: none;\r
    background-color: var(--SmartThemeBlurTintColor);\r
    backdrop-filter: var(--SmartThemeBackdropFilter2x);\r
    -webkit-backdrop-filter: var(--SmartThemeBackdropFilter2x);\r
\r
    min-width: 100px;\r
    max-width: var(--sheldWidth);\r
    height: calc(100vh - 84px);\r
    height: calc(100dvh - 84px);\r
    min-height: calc(100vh - 84px);\r
    min-height: calc(100dvh - 84px);\r
    max-height: calc(100vh - 84px);\r
    max-height: calc(100dvh - 84px);\r
    position: absolute;\r
    z-index: 4001;\r
    margin-left: auto;\r
    margin-right: auto;\r
    left: 0;\r
    right: 0;\r
    top: var(--topBarBlockSize);\r
    box-shadow: 0 0 20px var(--black70a);\r
    padding: 10px;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 0 0 10px 10px;\r
    overflow-y: auto;\r
}\r
\r
#character_popup h3 {\r
    margin-top: 0;\r
    margin-bottom: 0;\r
    margin-left: 0;\r
    display: inline;\r
}\r
\r
h4 {\r
    margin: 5px 0;\r
}\r
\r
h5 {\r
    margin: 5px 0;\r
}\r
\r
#character_popup h5 {\r
    color: var(--grey50);\r
}\r
\r
\r
#character_popup_text {\r
    align-items: center;\r
}\r
\r
#personality_textarea {\r
    width: 100%;\r
}\r
\r
#mes_example_div {\r
    height: 100%;\r
    display: flex;\r
    flex-grow: 1;\r
}\r
\r
#scenario_pole {\r
    width: 100%;\r
    margin-left: 0;\r
}\r
\r
#mes_example_textarea {\r
    width: 100%;\r
    height: 100%;\r
    margin-left: 0;\r
}\r
\r
#character_popup_ok {\r
    cursor: pointer;\r
    display: none;\r
    height: 40px;\r
    margin-top: 15px;\r
    margin-left: 36px;\r
    backdrop-filter: var(--SmartThemeBackdropFilter);\r
    background-color: var(--black70a);\r
    -webkit-backdrop-filter: var(--SmartThemeBackdropFilter);\r
    width: 110px;\r
    text-align: center;\r
}\r
\r
#shadow_select_chat_popup {\r
    display: none;\r
    opacity: 1.0;\r
    position: absolute;\r
    width: 100%;\r
    height: 100vh;\r
    height: 100dvh;\r
    z-index: 4100;\r
    top: 0;\r
    background-color: var(--black70a);\r
    backdrop-filter: var(--SmartThemeBackdropFilter);\r
    -webkit-backdrop-filter: var(--SmartThemeBackdropFilter);\r
}\r
\r
#select_chat_popup {\r
    display: flex;\r
    flex-direction: column;\r
    max-width: var(--sheldWidth);\r
    height: min-content;\r
    max-height: calc(100vh - var(--topBarBlockSize));\r
    max-height: calc(100dvh - var(--topBarBlockSize));\r
    min-height: 100px;\r
    position: absolute;\r
    z-index: 2066;\r
    left: 0;\r
    right: 0;\r
    top: 0;\r
    bottom: 0;\r
    margin-top: auto;\r
    margin-bottom: auto;\r
    margin-left: auto;\r
    margin-right: auto;\r
    box-shadow: 0px 0px 20px black;\r
    padding: 10px;\r
    background-color: var(--SmartThemeBlurTintColor);\r
    border-radius: 10px;\r
    overflow-y: hidden;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
}\r
\r
#export_div {\r
    cursor: pointer;\r
}\r
\r
#select_chat_div,\r
.swipe_picker_div {\r
    padding: 0;\r
    height: 100%;\r
    overflow-y: auto;\r
}\r
\r
#select_chat_div hr,\r
.swipe_picker_div hr {\r
    margin: 0;\r
}\r
\r
.select_chat_block_wrapper {\r
    cursor: pointer;\r
}\r
\r
.select_chat_block,\r
.swipe_picker_block {\r
    border-radius: 5px;\r
    margin-top: 5px;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    padding: 5px 7px;\r
}\r
\r
.select_chat_block:hover,\r
.swipe_picker_block:hover {\r
    background-color: var(--white30a);\r
}\r
\r
.select_chat_block[highlight],\r
.swipe_picker_block[highlight] {\r
    background-color: var(--cobalt30a);\r
}\r
\r
.swipe_picker_block {\r
    cursor: pointer;\r
    -webkit-user-select: none;\r
    user-select: none;\r
}\r
\r
.swipe_picker_block .select_chat_block_mes {\r
    text-align: left;\r
}\r
\r
.swipe_picker_block .select_chat_actions {\r
    align-items: baseline;\r
}\r
\r
.swipe_picker_expand_toggle {\r
    display: none !important;\r
}\r
\r
.swipe_picker_block:has(.swipe_picker_expand_toggle:checked) .select_chat_block_mes {\r
    display: block;\r
    -webkit-line-clamp: unset;\r
    line-clamp: unset;\r
    white-space: pre-wrap;\r
    overflow-wrap: anywhere;\r
}\r
\r
.swipe_picker_expand_label {\r
    cursor: pointer;\r
    opacity: 0.5;\r
}\r
\r
.swipe_picker_expand_label:hover {\r
    opacity: 1;\r
}\r
\r
.swipe_picker_copy {\r
    cursor: pointer;\r
    opacity: 0.5;\r
}\r
\r
.swipe_picker_copy:hover {\r
    opacity: 1;\r
}\r
\r
.swipe_picker_block:has(.swipe_picker_expand_toggle:checked) .swipe_picker_expand_label {\r
    transform: rotate(180deg);\r
}\r
\r
.select_chat_block .avatar {\r
    grid-row: span 2;\r
}\r
\r
.select_chat_block_filename_item {\r
    opacity: 0.5;\r
    width: fit-content;\r
}\r
\r
.select_chat_block_filename {\r
    flex: 1\r
}\r
\r
.renameChatButton,\r
.exportRawChatButton,\r
.exportChatButton {\r
    cursor: pointer;\r
}\r
\r
.select_chat_block_mes {\r
    font-size: calc(var(--mainFontSize) - .25rem);\r
    display: -webkit-box;\r
    -webkit-line-clamp: 3;\r
    -webkit-box-orient: vertical;\r
    line-clamp: 3;\r
    overflow: hidden;\r
}\r
\r
.PastChat_cross {\r
    width: 15px;\r
    height: 15px;\r
    cursor: pointer;\r
    opacity: 0.4;\r
}\r
\r
\r
.PastChat_cross:not(.disabled):hover {\r
    color: red;\r
    filter: drop-shadow(0 0 2px red);\r
    -webkit-animation: infinite-spinning 1s ease-out 0s infinite normal;\r
    animation: infinite-spinning 1s ease-out 0s infinite normal;\r
}\r
\r
.swipe_picker_delete.disabled {\r
    cursor: default !important;\r
    opacity: 0.2;\r
}\r
\r
.swipe_picker_delete.disabled:hover {\r
    cursor: default !important;\r
    color: inherit;\r
    filter: none;\r
    -webkit-animation: none;\r
    animation: none;\r
    opacity: 0.2 !important;\r
}\r
\r
#export_character_div {\r
    display: grid;\r
    grid-template-columns: 340px auto;\r
}\r
\r
body .ui-autocomplete {\r
    max-height: 300px;\r
    overflow-y: auto;\r
}\r
\r
body .ui-front {\r
    z-index: 10000;\r
}\r
\r
\r
body .ui-slider-handle {\r
    background-color: var(--SmartThemeBlurTintColor);\r
    border: 1px solid var(--SmartThemeBorderColor) !important;\r
    border-radius: 5px;\r
    outline: 1px solid var(--grey5020a);\r
    box-shadow: 0 0 3px var(--black50a);\r
    text-shadow: 0px 0px calc(var(--shadowWidth) * 1px) var(--SmartThemeShadowColor);\r
    width: 50px !important;\r
    padding: 0 5px;\r
    text-align: center;\r
    margin-left: 0;\r
    opacity: 1 !important;\r
    transition: filter var(--animation-duration-2x);\r
    filter: brightness(1.2);\r
}\r
\r
.ui-slider-handle.ui-state-default {\r
    color: var(--SmartThemeBodyColor);\r
    background: var(--SmartThemeBlurTintColor);\r
}\r
\r
.ui-slider-handle:focus {\r
    outline: none;\r
}\r
\r
.ui-slider-handle.ui-state-hover {\r
    color: var(--SmartThemeBodyColor);\r
    background: var(--SmartThemeBlurTintColor);\r
    filter: brightness(1.2)\r
}\r
\r
.ui-slider-handle.ui-state-active {\r
    color: var(--SmartThemeBodyColor);\r
    background: var(--SmartThemeBlurTintColor);\r
    filter: brightness(1.5);\r
    border-color: var(--SmartThemeBorderColor) !important;\r
}\r
\r
body .ui-widget-content {\r
    background-color: var(--SmartThemeBlurTintColor);\r
    border: 1px solid var(--SmartThemeBorderColor) !important;\r
    border-radius: 10px;\r
    box-shadow: 0 0 3px var(--black50a);\r
    text-shadow: 0px 0px calc(var(--shadowWidth) * 1px) var(--SmartThemeShadowColor);\r
    backdrop-filter: var(--SmartThemeBackdropFilter2x);\r
    color: var(--SmartThemeBodyColor);\r
}\r
\r
.ui-slider {\r
    margin: 5px 0;\r
    outline: 1px solid var(--grey5050a);\r
    border-radius: 5px !important;\r
}\r
\r
body .ui-widget-content .ui-state-active:not(.ui-slider-handle) {\r
    margin: unset !important;\r
}\r
\r
body .ui-widget-content .ui-menu-divider {\r
    display: none;\r
}\r
\r
body .ui-widget-content .ui-menu-item-wrapper {\r
    background: unset;\r
    border: unset;\r
}\r
\r
body .ui-widget-content li {\r
    padding: 5px;\r
    text-decoration: none;\r
    display: flex;\r
    align-items: center;\r
    cursor: pointer;\r
    opacity: 0.5;\r
    transition: opacity var(--animation-duration-2x);\r
}\r
\r
body .ui-widget-content li:hover {\r
\r
    opacity: 1;\r
}\r
\r
#group_avatar_preview .missing-avatar {\r
    display: inline;\r
    vertical-align: middle;\r
}\r
\r
body.big-avatars .group_select .missing-avatar {\r
    display: flex;\r
    justify-content: center;\r
    align-items: center;\r
}\r
\r
body.big-avatars .missing-avatar {\r
    width: calc(var(--avatar-base-width)* var(--big-avatar-width-factor));\r
    height: calc(var(--avatar-base-height)* var(--big-avatar-height-factor));\r
}\r
\r
.missing-avatar {\r
    font-size: 36px;\r
    width: var(--avatar-base-width);\r
    height: var(--avatar-base-height);\r
    text-align: center;\r
}\r
\r
.userSettingsInnerExpandable {\r
    border: 1px solid;\r
    border-color: var(--SmartThemeBorderColor);\r
    border-radius: 5px;\r
    padding: 2px 5px !important;\r
    margin: 5px 0;\r
}\r
\r
.warning {\r
    color: var(--warning);\r
    font-weight: bolder;\r
}\r
\r
.slider_hint {\r
    display: flex;\r
    flex-direction: row;\r
    align-items: baseline;\r
    justify-content: space-between;\r
    width: 100%;\r
    position: relative;\r
}\r
\r
#talkativeness_expander {\r
    flex: 1;\r
}\r
\r
#talkativeness_div input[type="range"] {\r
    width: 100%;\r
}\r
\r
.slider_hint span {\r
    font-size: calc(var(--mainFontSize) - .25rem);\r
}\r
\r
.slider_hint span:nth-child(2) {\r
    position: absolute;\r
    left: 50%;\r
    transform: translateX(-50%);\r
}\r
\r
p {\r
    margin-bottom: 16px;\r
    margin-top: 0;\r
}\r
\r
h1 {\r
    font-size: calc(var(--mainFontSize) + 1rem);\r
    line-height: 32px;\r
    margin-bottom: 22px;\r
}\r
\r
h2 {\r
    margin-top: 5px;\r
    margin-bottom: 22px;\r
}\r
\r
.right_menu_button h2 {\r
    margin-top: 0;\r
    margin-bottom: 0;\r
}\r
\r
.right_menu_button img {\r
    display: block;\r
    cursor: pointer;\r
    height: 26px;\r
}\r
\r
a {\r
    color: orange;\r
    color: var(--SmartThemeQuoteColor);\r
    text-decoration: none;\r
}\r
\r
a:hover {\r
    filter: brightness(1.25);\r
}\r
\r
#export_format_popup {\r
    display: none;\r
    z-index: 9999;\r
}\r
\r
#rawPromptPopup {\r
    inset: 0px auto auto 0px;\r
    margin: 0px;\r
    transform: translate(500px, 0px);\r
    display: block;\r
    overflow-wrap: break-word;\r
    white-space: normal;\r
    max-width: calc(((100vw - 500px) / 2) - 10px);\r
    max-width: calc(((100dvw - 500px) / 2) - 10px);\r
    position: absolute;\r
    z-index: 9999;\r
    max-height: 90vh;\r
    max-height: 90dvh;\r
\r
    height: 49vh;\r
    height: 49dvh;\r
\r
    padding: 5px;\r
    overflow-y: auto;\r
    display: none;\r
}\r
\r
#rawPromptWrapper {\r
    white-space: pre-wrap;\r
    word-wrap: break-word;\r
    width: 100%;\r
    text-align: start;\r
    overflow-y: auto;\r
    max-height: 100%;\r
}\r
\r
.list-group {\r
    display: flex;\r
    flex-direction: column;\r
    padding-left: 0;\r
    margin-top: 0;\r
    overflow: hidden;\r
    background-color: var(--SmartThemeBlurTintColor);\r
    backdrop-filter: var(--SmartThemeBackdropFilter2x);\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 10px;\r
    box-shadow: 0 0 5px black;\r
    text-shadow: 0px 0px calc(var(--shadowWidth) * 1px) var(--SmartThemeShadowColor);\r
}\r
\r
\r
\r
\r
\r
#nav-toggle {\r
    position: fixed;\r
    right: 13px;\r
    top: 12px;\r
    padding: 0;\r
    margin: 0;\r
    cursor: pointer;\r
    height: 0;\r
    width: 0;\r
    z-index: 3001;\r
}\r
\r
#hidden-divs {\r
    display: none;\r
}\r
\r
\r
.mes .mes_citations_wrapper:empty {\r
    display: none;\r
}\r
\r
.mes .mes_citations_wrapper {\r
    margin-top: 0.45em;\r
    padding-right: var(--mes-right-spacing);\r
}\r
\r
.mes .mes_citations {\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 6px;\r
    padding: 0.3em 0.6em;\r
    font-size: 0.85em;\r
    opacity: 0.9;\r
}\r
\r
.mes .mes_citations_summary {\r
    cursor: pointer;\r
    user-select: none;\r
    font-weight: 600;\r
    list-style: none;\r
    display: flex;\r
    align-items: center;\r
    gap: 0.4em;\r
}\r
\r
.mes .mes_citations_summary::-webkit-details-marker {\r
    display: none;\r
}\r
\r
.mes .mes_citations_list {\r
    margin: 0.4em 0 0.1em;\r
    padding-left: 1.3em;\r
    display: flex;\r
    flex-direction: column;\r
    gap: 0.25em;\r
}\r
\r
.mes .mes_citation_item {\r
    line-height: 1.35;\r
}\r
\r
.mes .mes_citation_link {\r
    text-decoration: underline;\r
    word-break: break-word;\r
}\r
\r
.mes .mes_citation_excerpt {\r
    display: block;\r
    font-size: 0.92em;\r
    opacity: 0.78;\r
    margin-top: 0.1em;\r
    word-break: break-word;\r
}\r
\r
\r
.mes .mes_media_wrapper:empty {\r
    display: none;\r
}\r
\r
.mes .mes_media_wrapper {\r
    display: flex;\r
    flex-direction: row;\r
    align-items: center;\r
    flex-wrap: wrap;\r
    gap: 0.5em;\r
    padding-right: var(--mes-right-spacing);\r
}\r
\r
.mes_media_wrapper:not(:empty)~.mes_file_wrapper:not(:empty) {\r
    margin-top: 0.5em;\r
}\r
\r
.mes .mes_img_container,\r
.mes .mes_video_container {\r
    max-width: 100%;\r
\r
    display: none;\r
    position: relative;\r
    width: fit-content;\r
    transition: all var(--animation-duration);\r
    border-radius: 5px;\r
    overflow: hidden;\r
}\r
\r
.mes .mes_video_container:has(.mes_video[src]) {\r
    display: flex;\r
}\r
\r
.mes_img {\r
    max-width: 100%;\r
    max-height: 40vh;\r
    image-rendering: -webkit-optimize-contrast;\r
    cursor: pointer;\r
}\r
\r
.mes_img.error {\r
    visibility: hidden;\r
    min-height: 100px;\r
    min-width: 120px;\r
}\r
\r
.mes_img_swipes,\r
.mes_img_controls,\r
.mes_video_controls {\r
    position: absolute;\r
    top: 0;\r
    left: 0;\r
    width: 100%;\r
    display: flex;\r
    opacity: 0;\r
    flex-direction: row;\r
    justify-content: space-between;\r
    align-items: center;\r
    padding: 10px;\r
    z-index: 1;\r
    transition: opacity var(--animation-duration) ease-in-out;\r
    background: linear-gradient(rgba(0, 0, 0, 0.8), transparent);\r
}\r
\r
.mes_img_swipes {\r
    top: unset;\r
    bottom: 0;\r
    background: linear-gradient(transparent, rgba(0, 0, 0, 0.8));\r
}\r
\r
\r
.mes .mes_video_container .mes_img_swipes {\r
    pointer-events: none;\r
}\r
\r
.mes .mes_video_container .mes_img_swipes :is(.mes_img_swipe_left, .mes_img_swipe_right) {\r
    pointer-events: auto;\r
}\r
\r
.mes_img_swipes .right_menu_button,\r
.mes_img_controls .right_menu_button,\r
.mes_video_controls .right_menu_button {\r
    filter: brightness(90%);\r
    text-shadow: 1px 1px var(--SmartThemeShadowColor) !important;\r
    padding: 1px;\r
    height: 1.25em;\r
    width: 1.25em;\r
}\r
\r
.mes_img_swipes .right_menu_button::before,\r
.mes_img_controls .right_menu_button::before,\r
.mes_video_controls .right_menu_button::before {\r
\r
    position: relative;\r
    top: 0.6125em;\r
}\r
\r
.mes_img_swipes .right_menu_button:hover,\r
.mes_img_controls .right_menu_button:hover,\r
.mes_video_controls .right_menu_button:hover {\r
    filter: brightness(150%);\r
}\r
\r
\r
\r
\r
.mes_img_container:has(.mes_img.error) .mes_img_swipes,\r
.mes_img_container:has(.mes_img.error) .mes_img_controls,\r
.mes_img_container:hover .mes_img_swipes,\r
.mes_img_container:focus-within .mes_img_swipes,\r
.mes_img_container:hover .mes_img_controls,\r
.mes_img_container:focus-within .mes_img_controls,\r
.mes_video_container:hover .mes_video_controls,\r
.mes_video_container:has(.mes_video.error) .mes_img_swipes,\r
.mes_video_container:hover .mes_img_swipes {\r
    opacity: 1;\r
}\r
\r
.mes_media_container:has(.error) .mes_img_controls,\r
.mes_media_container:has(.error) .mes_img_swipes {\r
    background: none;\r
}\r
\r
.mes .mes_img_container {\r
    display: flex;\r
}\r
\r
body:not(.caption) .mes_img_caption {\r
    display: none;\r
}\r
\r
.mes_img_container:not(.img_swipes) .mes_img_swipes {\r
    display: none;\r
}\r
\r
.mes_img_swipe_counter {\r
    font-weight: 600;\r
    filter: drop-shadow(2px 4px 6px black);\r
    cursor: default;\r
}\r
\r
.img_enlarged_holder {\r
\r
    min-height: 120px;\r
}\r
\r
.img_enlarged_holder:has(.zoomed) {\r
    overflow: auto;\r
}\r
\r
.img_enlarged {\r
    object-fit: contain;\r
    max-width: 100%;\r
    height: 100%;\r
    cursor: zoom-in\r
}\r
\r
.img_enlarged.zoomed {\r
    object-fit: cover;\r
    width: auto;\r
    height: auto;\r
    cursor: zoom-out;\r
}\r
\r
.img_enlarged_container {\r
    display: flex;\r
    flex-direction: column;\r
    justify-content: center;\r
    padding: 0px;\r
    height: 100%;\r
    width: 100%;\r
}\r
\r
.img_enlarged_container pre code {\r
    position: relative;\r
    display: block;\r
    overflow-x: auto;\r
    padding: 1em;\r
}\r
\r
.img_enlarged_container pre {\r
    max-height: 25vh;\r
    max-height: 25dvh;\r
    flex-shrink: 0;\r
    overflow: auto;\r
}\r
\r
.popup:has(.img_enlarged.zoomed).large_dialogue_popup {\r
    height: 100vh !important;\r
    height: 100dvh !important;\r
    max-height: 100vh !important;\r
    max-height: 100dvh !important;\r
    max-width: 100vw !important;\r
    max-width: 100dvw !important;\r
    padding: 0;\r
}\r
\r
.popup:has(.img_enlarged.zoomed).large_dialogue_popup .popup-content {\r
    margin: 0;\r
    padding: 0;\r
}\r
\r
.popup:has(.img_enlarged.zoomed).large_dialogue_popup .img_enlarged_container pre {\r
    display: none;\r
}\r
\r
.popup:has(.img_enlarged.zoomed).large_dialogue_popup .popup-button-close {\r
    display: none !important;\r
}\r
\r
.cropper-container {\r
    max-width: 100% !important;\r
}\r
\r
\r
.mes_video {\r
    max-width: 100%;\r
    max-height: 400px;\r
    background: #000;\r
}\r
\r
\r
.mes_video::-webkit-media-controls {\r
    display: flex !important;\r
}\r
\r
.mes_video::-webkit-media-controls-panel {\r
    background-color: rgba(0, 0, 0, 0.2);\r
}\r
\r
\r
.delete-button {\r
    margin-right: 10px;\r
    display: inline-flex;\r
}\r
\r
#extensions_settings .inline-drawer-toggle.inline-drawer-header,\r
#extensions_settings2 .inline-drawer-toggle.inline-drawer-header,\r
#user-settings-block h4,\r
.standoutHeader {\r
    background-image: linear-gradient(348deg, var(--white30a)2%, var(--grey30a)10%, var(--black70a)95%, var(--SmartThemeQuoteColor)100%);\r
    margin-bottom: 5px;\r
    border-radius: 10px;\r
    padding: 2px 5px;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    transition: all var(--animation-duration-2x);\r
}\r
\r
.standoutHeader.inline-drawer-header {\r
    padding: 6px 10px;\r
    margin-bottom: 0;\r
    border-radius: 8px;\r
}\r
\r
.standoutHeader~.inline-drawer-content {\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    padding: 8px;\r
    border-radius: 0 0 8px 8px;\r
    background-color: color-mix(in srgb, var(--SmartThemeBlurTintColor) 80%, transparent);\r
    margin-top: -1px;\r
}\r
\r
#user-settings-block [name="MiscellaneousToggles"],\r
#CustomCSS-block,\r
#CustomCSS-textAreaBlock {\r
    display: contents;\r
}\r
\r
#customCSS {\r
    flex: 1 1 auto;\r
    height: 24vh;\r
    height: 24dvh;\r
    min-height: 20vh;\r
    min-height: 20dvh;\r
    max-height: 40vh;\r
    width: 100%;\r
    display: flex;\r
    flex-direction: column;\r
}\r
\r
#customCSS[data-readonly="true"] {\r
    opacity: 0.72;\r
}\r
\r
.luker_custom_css_modal_editor {\r
    width: 100%;\r
    height: 65vh;\r
    min-height: 360px;\r
    display: flex;\r
    flex-direction: column;\r
}\r
\r
#customCSS_builtin_notice {\r
    padding: 8px 10px;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 6px;\r
    align-items: flex-start;\r
}\r
\r
#ui_language_select {\r
    width: 8em;\r
}\r
\r
#extensions_settings .inline-drawer-toggle.inline-drawer-header:hover,\r
#extensions_settings2 .inline-drawer-toggle.inline-drawer-header:hover,\r
.standoutHeader.inline-drawer-header:hover {\r
    filter: brightness(150%);\r
}\r
\r
.menu_button_icon {\r
    display: flex;\r
    align-items: center;\r
    width: fit-content;\r
    gap: 5px;\r
}\r
\r
.menu_button_icon span {\r
    font-size: calc(var(--mainFontSize) * 0.9);\r
}\r
\r
\r
\r
#top-settings-holder {\r
    display: flex;\r
    margin: 0 auto;\r
    height: var(--topBarBlockSize);\r
    justify-content: center;\r
    z-index: 3005;\r
    position: relative;\r
    width: var(--sheldWidth);\r
\r
}\r
\r
body.luker-immersive-mode:not(.luker-immersive-keep-top-bar) #top-bar,\r
body.luker-immersive-mode:not(.luker-immersive-keep-top-bar) #top-settings-holder {\r
    display: none !important;\r
}\r
\r
body.luker-immersive-mode:not(.luker-immersive-keep-top-bar) #sheld {\r
    top: 0;\r
    height: calc(var(--doc-height) - 1px);\r
    max-height: calc(var(--doc-height) - 1px);\r
}\r
\r
body.luker-immersive-mode.luker-immersive-keep-top-bar #sheld {\r
    height: calc(var(--doc-height) - var(--topBarBlockSize) - 1px);\r
    max-height: calc(var(--doc-height) - var(--topBarBlockSize) - 1px);\r
}\r
\r
body.luker-immersive-mode #chat {\r
    max-height: calc(var(--doc-height) - var(--bottomFormBlockSize));\r
}\r
\r
#immersiveExitButton {\r
    display: none;\r
    position: fixed;\r
    top: calc(env(safe-area-inset-top, 0px) + 6px);\r
    right: calc(env(safe-area-inset-right, 0px) + 8px);\r
    z-index: 10000;\r
    margin: 0;\r
    padding: 6px 9px;\r
    border-radius: 8px;\r
    background: rgba(0, 0, 0, 0.35);\r
    color: #fff;\r
    cursor: pointer;\r
    opacity: 0.45;\r
    transition: opacity 0.18s ease-in-out;\r
    user-select: none;\r
    -webkit-tap-highlight-color: transparent;\r
}\r
\r
#immersiveExitButton:hover,\r
#immersiveExitButton:focus,\r
#immersiveExitButton:active {\r
    opacity: 1;\r
    outline: none;\r
}\r
\r
body.luker-immersive-mode:not(.luker-immersive-keep-top-bar) #immersiveExitButton {\r
    display: inline-flex;\r
    align-items: center;\r
    justify-content: center;\r
}\r
\r
body:has(.drawer-content.maximized) #top-settings-holder:has(.drawer-content.openDrawer:not(.fillLeft):not(.fillRight)),\r
body:has(.drawer-content.open) #top-settings-holder:has(.drawer-content.openDrawer:not(.fillLeft):not(.fillRight)),\r
body:has(#character_popup.open) #top-settings-holder:has(.drawer-content.openDrawer:not(.fillLeft):not(.fillRight)) {\r
    z-index: 4005;\r
}\r
\r
.drawer {\r
    align-items: center;\r
    justify-content: center;\r
    display: flex;\r
    flex-flow: row;\r
    width: 100%;\r
}\r
\r
.drawer-icon {\r
    display: inline-block;\r
    cursor: pointer;\r
    font-size: var(--topBarIconSize);\r
    padding: 1px 3px;\r
}\r
\r
.drawer-icon.openIcon {\r
    transition: all var(--animation-duration-2x);\r
}\r
\r
.drawer-icon.closedIcon {\r
    opacity: 0.3;\r
    transition: all var(--animation-duration-2x);\r
}\r
\r
.drawer-icon.closedIcon:hover {\r
    opacity: 1;\r
}\r
\r
.code-copy {\r
    cursor: pointer;\r
    position: absolute;\r
    top: 0;\r
    right: 0;\r
    height: 22px;\r
    width: 22px;\r
    margin: 4px;\r
    opacity: 0.4;\r
    display: flex;\r
    align-items: center;\r
    justify-content: center;\r
}\r
\r
.code-copy:hover {\r
    opacity: 0.8;\r
}\r
\r
\r
.custom-drawer-icon,\r
.inline-drawer-icon {\r
    display: block;\r
    cursor: pointer;\r
    font-size: calc(var(--mainFontSize) * 1.25);\r
    background-size: cover;\r
    background-repeat: no-repeat;\r
    opacity: 0.6;\r
    transition: opacity var(--animation-duration-2x), transform var(--animation-duration-2x);\r
}\r
\r
.inline-drawer-header:hover .inline-drawer-icon {\r
    opacity: 0.9;\r
}\r
\r
.inline-drawer-header {\r
    display: flex;\r
    justify-content: space-between;\r
    align-items: center;\r
    padding: 6px 2px;\r
    cursor: pointer;\r
    border-radius: 6px;\r
    transition: background-color var(--animation-duration-2x);\r
}\r
\r
.inline-drawer-header:hover {\r
    background: color-mix(in srgb, var(--SmartThemeBodyColor) 5%, transparent);\r
}\r
\r
.inline-drawer-content {\r
    display: none;\r
}\r
\r
.drawer25pWidth {\r
    flex-basis: calc((var(--sheldWidth) / 4) - 16px);\r
}\r
\r
.drawer33pWidth {\r
    flex-basis: calc((var(--sheldWidth) / 3) - 16px);\r
}\r
\r
.drawer-content {\r
    background-color: var(--SmartThemeBlurTintColor);\r
    color: var(--SmartThemeBodyColor);\r
    border-radius: 10px;\r
    padding: 5px;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    min-width: 450px;\r
    width: var(--sheldWidth);\r
    overflow-y: hidden;\r
    max-height: calc(100vh - calc(var(--topBarBlockSize) + var(--bottomFormBlockSize)));\r
    max-height: calc(100dvh - calc(var(--topBarBlockSize) + var(--bottomFormBlockSize)));\r
    display: none;\r
    position: absolute;\r
    top: var(--topBarBlockSize);\r
    left: 0;\r
    right: 0;\r
    margin: 0 auto;\r
    height: 0;\r
    backdrop-filter: var(--SmartThemeBackdropFilter);\r
    -webkit-backdrop-filter: var(--SmartThemeBackdropFilter);\r
\r
    transition-property: height, display;\r
    transition-duration: var(--animation-duration-2x);\r
    transition-timing-function: ease-in-out;\r
    transition-behavior: allow-discrete;\r
}\r
\r
#movingDivs>.drawer-content {\r
    height: unset;\r
}\r
\r
.drawer-content.openDrawer {\r
    display: block;\r
    height: auto;\r
    height: calc-size(auto, size);\r
    overflow-y: auto;\r
\r
    @supports selector(::-webkit-scrollbar-thumb) {\r
        animation: hide-scroll var(--animation-duration-2x) backwards;\r
    }\r
\r
    @starting-style {\r
        height: 0;\r
    }\r
}\r
\r
body.movingUI .inline-drawer-maximize {\r
    display: none;\r
}\r
\r
body:not(.movingUI) .drawer-content.maximized {\r
    width: var(--sheldWidth) !important;\r
    top: var(--topBarBlockSize) !important;\r
    margin: 0 auto !important;\r
    right: 0 !important;\r
}\r
\r
\r
.fillRight,\r
.fillLeft,\r
#WorldInfo,\r
#floatingPrompt {\r
    min-width: 100px !important;\r
    min-height: 100px !important;\r
    position: fixed;\r
}\r
\r
.fillLeft,\r
.fillRight {\r
    width: max(320px, calc((100vw - var(--sheldWidth) - 2px) /2));\r
    width: max(320px, calc((100dvw - var(--sheldWidth) - 2px) /2));\r
    max-height: calc(100vh - var(--topBarBlockSize));\r
    max-height: calc(100dvh - var(--topBarBlockSize));\r
    height: 0;\r
    position: fixed;\r
    top: 0;\r
    margin: 0;\r
    box-shadow: none;\r
    overflow: hidden;\r
    flex-flow: column;\r
    min-width: 100px;\r
}\r
\r
.fillLeft {\r
    left: 0;\r
    right: auto;\r
}\r
\r
.fillRight {\r
    right: 0;\r
    left: calc(100% - var(--sheldWidth) /2 + var(--sheldWidth) +1px);\r
    z-index: 3000;\r
}\r
\r
.fillLeft.openDrawer,\r
.fillRight.openDrawer {\r
    display: flex;\r
    height: 100%;\r
\r
    @starting-style {\r
        height: 0;\r
    }\r
}\r
\r
\r
\r
.scrollableInner {\r
    overflow-x: hidden;\r
    height: 100%;\r
}\r
\r
.scrollableInnerFull {\r
    height: 100%;\r
    overflow-Y: auto;\r
    overflow-X: hidden;\r
}\r
\r
.fillLeft .scrollableInner {\r
    padding: 0.5em 0.75em 0.5em 0.5em\r
}\r
\r
.drawer-content select {\r
    width: 100%;\r
    font-size: calc(var(--mainFontSize) * 0.95);\r
}\r
\r
.settingsSectionWrap {\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 10px;\r
    padding: 5px;\r
}\r
\r
.wi-enter-footer-text {\r
    font-size: calc(var(--mainFontSize) * 0.8);\r
    color: var(--SmartThemeBodyColor);\r
}\r
\r
#openai_api-presets select {\r
    width: 100%;\r
}\r
\r
.template_element {\r
    display: none !important;\r
}\r
\r
.openai_logit_bias_text,\r
.openai_logit_bias_value {\r
    flex: 1;\r
}\r
\r
.editable-slider-notification {\r
    position: absolute;\r
    right: 0px;\r
    left: 0px;\r
    margin: 0 auto;\r
    width: 70%;\r
    top: 5px;\r
    padding: 0;\r
    display: block;\r
    text-align: center;\r
}\r
\r
.openai_logit_bias_form {\r
    display: flex;\r
    flex-direction: row;\r
    column-gap: 10px;\r
    align-items: center;\r
}\r
\r
.openai_logit_bias_list {\r
    display: flex;\r
    flex-direction: column;\r
    gap: 10px;\r
}\r
\r
.openai_logit_bias_list:empty {\r
    width: 100%;\r
    height: 100%;\r
}\r
\r
.logit_bias_form {\r
    display: flex;\r
    flex-direction: row;\r
    column-gap: 10px;\r
    align-items: center;\r
}\r
\r
.logit_bias_text,\r
.logit_bias_value {\r
    flex: 1;\r
}\r
\r
.logit_bias_list {\r
    display: flex;\r
    flex-direction: column;\r
    gap: 10px;\r
}\r
\r
.logit_bias_list:empty {\r
    width: 100%;\r
    height: 100%;\r
}\r
\r
.logit_bias_list:empty::before {\r
    display: flex;\r
    align-items: center;\r
    justify-content: center;\r
    content: "No items";\r
    font-weight: bolder;\r
    width: 100%;\r
    height: 100%;\r
    opacity: 0.8;\r
    min-height: 2.5em;\r
}\r
\r
.openai_logit_bias_preset_form {\r
    display: flex;\r
    flex-direction: row;\r
    width: 100%;\r
    gap: 5px;\r
    align-items: baseline;\r
}\r
\r
#openai_logit_bias_new_entry {\r
    margin-top: 0.5rem;\r
}\r
\r
.openai_logit_bias_preset_form select {\r
    flex: 1;\r
}\r
\r
.openai_logit_bias_list:empty::before {\r
    display: flex;\r
    align-items: center;\r
    justify-content: center;\r
    content: "No items";\r
    font-weight: bolder;\r
    width: 100%;\r
    height: 100%;\r
    opacity: 0.8;\r
    min-height: 2.5em;\r
}\r
\r
.openai_restorable,\r
.title_restorable {\r
    display: flex;\r
    flex-direction: row;\r
    justify-content: space-between;\r
    align-items: center;\r
}\r
\r
.preset_manager_header_actions {\r
    align-items: center;\r
    flex: 0 0 auto;\r
}\r
\r
.preset_manager_header_actions .menu_button {\r
    margin: 0;\r
}\r
\r
#openai_api-presets .preset_manager_select_row {\r
    align-items: center;\r
    flex-wrap: wrap;\r
    row-gap: 6px;\r
    min-width: 0;\r
}\r
\r
#openai_api-presets .preset_manager_select_row > select,\r
#openai_api-presets .preset_manager_select_row > .select2-container {\r
    flex: 1 1 16rem;\r
    min-width: min(100%, 16rem);\r
}\r
\r
#openai_api-presets .preset_manager_select_row > .select2-container {\r
    width: auto !important;\r
}\r
\r
#openai_api-presets .preset_manager_select_row > .luker-char-bound-preset-badge,\r
#openai_api-presets .preset_manager_select_actions {\r
    flex: 0 0 auto;\r
}\r
\r
#openai_api-presets .preset_manager_select_actions {\r
    align-items: center;\r
    margin-left: auto;\r
}\r
\r
.openai_restorable .right_menu_button img {\r
    height: 20px;\r
}\r
\r
#openai_api-presets {\r
    flex-direction: column;\r
    container-type: inline-size;\r
}\r
\r
@container (max-width: 27rem) {\r
    #openai_api-presets .preset_manager_select_row > select,\r
    #openai_api-presets .preset_manager_select_row > .select2-container {\r
        flex-basis: 100%;\r
    }\r
\r
    #openai_api-presets .preset_manager_select_row > .select2-container {\r
        width: 100% !important;\r
    }\r
\r
    #openai_api-presets .preset_manager_select_row > .luker-char-bound-preset-badge {\r
        margin-left: 0;\r
        max-width: 100%;\r
    }\r
\r
    #openai_api-presets .preset_manager_select_actions {\r
        flex: 0 0 100%;\r
        flex-wrap: wrap;\r
        justify-content: flex-end;\r
        margin-left: 0;\r
    }\r
}\r
\r
#ReverseProxyWarningMessage {\r
    display: none;\r
}\r
\r
#reverse_proxy_conflict_warning {\r
    display: none;\r
}\r
\r
\r
.reverse_proxy_warning:not(small),\r
.reverse_proxy_conflict_warning {\r
    color: var(--warning);\r
    background-color: color-mix(in srgb, var(--SmartThemeBlurTintColor) 85%, transparent);\r
    text-shadow: none !important;\r
    margin-top: 8px !important;\r
    border-radius: 8px;\r
    padding: 8px 12px;\r
    border: 1px solid color-mix(in srgb, var(--warning) 30%, var(--SmartThemeBorderColor));\r
    border-left: 3px solid var(--warning);\r
    font-size: calc(var(--mainFontSize) * 0.9);\r
    line-height: 1.4;\r
}\r
\r
.neutral_warning {\r
    color: var(--warning);\r
    font-weight: 800;\r
}\r
\r
.neutral_warning[data-for] {\r
    display: none;\r
}\r
\r
.max_context_unlocked_block .checkbox_label {\r
    flex-wrap: wrap;\r
}\r
\r
\r
#max_context_unlocked:not(:checked)+div {\r
    display: none;\r
}\r
\r
#rm_group_add_members a,\r
#rm_group_members a {\r
    color: var(--SmartThemeBodyColor);\r
}\r
\r
.draggable {\r
    min-width: 100px;\r
    min-height: 100px;\r
    max-height: 90vh;\r
    max-width: 90vw;\r
    width: calc((100vw - var(--sheldWidth)) /2);\r
    position: absolute;\r
    padding: 0;\r
    filter: drop-shadow(1px 1px 2px var(--black50a));\r
    z-index: 29;\r
    overflow: hidden;\r
    display: none;\r
    bottom: 0;\r
    border-radius: 10px;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    aspect-ratio: unset;\r
    backdrop-filter: var(--SmartThemeBackdropFilter);\r
    background-color: var(--SmartThemeBlurTintColor);\r
    padding: 5px;\r
}\r
\r
.zoomed_avatar {\r
\r
    --maxWidth: calc(90vh * 0.666);\r
\r
    --leftGapWidth: calc((100vw - var(--sheldWidth)) / 2);\r
\r
    --leftPosition: max(0px, calc((var(--leftGapWidth) - var(--maxWidth)) / 2));\r
    padding: 0;\r
    border: 0;\r
    background-color: transparent;\r
    max-width: var(--maxWidth);\r
    left: var(--leftPosition);\r
    position: absolute;\r
    height: auto;\r
    max-height: 90vh !important;\r
    align-items: start;\r
}\r
\r
\r
\r
\r
.zoomed_avatar_container {\r
    width: 100%;\r
\r
    max-height: 90vh;\r
    max-width: 90dvh;\r
}\r
\r
.zoomed_avatar img {\r
    height: unset !important;\r
    width: 100%;\r
    object-fit: contain !important;\r
    border-radius: 10px;\r
}\r
\r
\r
.no-scrollbar::-webkit-scrollbar {\r
    display: none;\r
}\r
\r
\r
.no-scrollbar {\r
    -ms-overflow-style: none;\r
\r
    scrollbar-width: none;\r
\r
}\r
\r
#groupMemberListPopoutClose {\r
    height: 15px;\r
    aspect-ratio: 1 / 1;\r
    font-size: 20px;\r
    opacity: 0.5;\r
    transition: all var(--animation-duration-2x);\r
}\r
\r
\r
\r
#groupMemberListPopout {\r
    padding: 0;\r
    height: 50%;\r
}\r
\r
#groupMemberListPopout #currentGroupMembers {\r
    height: 100%;\r
}\r
\r
#groupMemberListPopout #rm_group_members {\r
\r
    margin: 0;\r
    padding: 0;\r
    padding-top: 20px;\r
\r
}\r
\r
\r
\r
.timestamp {\r
    font-size: calc(var(--mainFontSize) * 0.7);\r
    font-weight: 400;\r
}\r
\r
.lastInContext {\r
    border-top: 3px dotted var(--SmartThemeQuoteColor) !important;\r
}\r
\r
.icon-svg {\r
\r
    fill: currentColor;\r
    width: auto;\r
    height: 14px;\r
    aspect-ratio: 1;\r
\r
    place-self: center;\r
}\r
\r
.model_metadata_tap_hint {\r
    position: fixed;\r
    z-index: 10000;\r
    display: none;\r
    max-width: min(82vw, 360px);\r
    padding: 6px 10px;\r
    border-radius: 8px;\r
    border: 1px solid color-mix(in srgb, var(--SmartThemeBorderColor) 70%, var(--SmartThemeBodyColor) 30%);\r
    background: color-mix(in srgb, var(--SmartThemeBlurTintColor) 88%, var(--SmartThemeBodyColor) 12%);\r
    color: var(--SmartThemeBodyColor);\r
    font-size: calc(var(--mainFontSize) * 0.8);\r
    line-height: 1.35;\r
    text-align: left;\r
    white-space: pre-wrap;\r
    word-break: break-word;\r
    box-shadow:\r
        0 10px 24px rgba(0, 0, 0, 0.35),\r
        0 2px 6px rgba(0, 0, 0, 0.22),\r
        inset 0 1px 0 color-mix(in srgb, white 20%, transparent);\r
    pointer-events: none;\r
    backdrop-filter: blur(var(--SmartThemeBlurStrength)) saturate(115%);\r
}\r
\r
.paginationjs {\r
    display: flex;\r
    align-items: center;\r
    flex-direction: row;\r
}\r
\r
\r
.paginationsjs-pages {\r
    margin: 0.5em 0;\r
    display: flex;\r
    justify-content: center;\r
    align-items: center;\r
}\r
\r
.paginationjs-pages ul {\r
    list-style-type: none;\r
    margin: 0.25em;\r
    padding: 0;\r
    display: flex;\r
    justify-content: center;\r
    align-items: center;\r
    gap: 5px;\r
    user-select: none;\r
}\r
\r
.paginationjs-size-changer select {\r
    width: unset;\r
    margin: 0;\r
    font-size: calc(var(--mainFontSize) * 0.85);\r
    padding-right: 20px;\r
}\r
\r
.paginationjs-pages ul li a {\r
    padding: 0.25em;\r
    font-family: 'StarPort Symbols';\r
    text-decoration: none;\r
    color: var(--SmartThemeBodyColor);\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 5px;\r
    transition: opacity var(--animation-duration-2x);\r
    opacity: 0.8;\r
    cursor: pointer;\r
}\r
\r
.paginationjs-pages ul li a:hover {\r
    opacity: 1;\r
}\r
\r
.paginationjs-pages ul li.active a {\r
    color: var(--SmartThemeQuoteColor);\r
    border-color: var(--SmartThemeQuoteColor);\r
    opacity: 1;\r
}\r
\r
.paginationjs-pages ul li.disabled a {\r
    opacity: 0.5;\r
    cursor: not-allowed;\r
}\r
\r
.paginationjs-nav {\r
    padding: 2px;\r
    font-size: calc(var(--mainFontSize) * .8);\r
    font-weight: bold;\r
    width: auto;\r
}\r
\r
.onboarding {\r
    display: flex;\r
    flex-direction: column;\r
    gap: 10px;\r
    text-align: left;\r
    height: 100%;\r
}\r
\r
.onboarding span.menu_button {\r
    display: inline-flex;\r
}\r
\r
.onboarding .onboardingMigrationPanel {\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 10px;\r
    padding: 10px;\r
    background: var(--black30a);\r
}\r
\r
.onboarding .onboardingMigrationPanel h3 {\r
    margin: 0 0 5px 0;\r
}\r
\r
.onboarding .onboardingMigrationSteps {\r
    margin-left: 20px;\r
}\r
\r
.onboarding .onboardingMigrationActions {\r
    justify-content: flex-start;\r
    text-align: left;\r
}\r
\r
.onboarding .onboardingMigrationActions .menu_button {\r
    margin: 0;\r
}\r
\r
.onboarding .onboardingMigrationActions .menu_button span {\r
    writing-mode: horizontal-tb;\r
    white-space: nowrap;\r
}\r
\r
.onboarding .onboardingMigrationActions .menu_button.disabled {\r
    opacity: 0.5;\r
    pointer-events: none;\r
}\r
\r
.onboarding .onboardingMigrationStatus {\r
    min-height: 1.2em;\r
    text-align: left;\r
}\r
\r
.onboarding>h3 {\r
    align-self: center;\r
}\r
\r
#show_more_messages {\r
    text-align: center;\r
    margin: 10px auto;\r
    font-weight: 500;\r
    order: -1;\r
    cursor: pointer;\r
    padding: 0.5em 1em;\r
    background-color: var(--SmartThemeBlurTintColor);\r
    width: fit-content;\r
    border-radius: 10px;\r
    outline: 1px solid var(--SmartThemeBorderColor);\r
    transition: filter var(--animation-duration-2x) ease-in-out;\r
}\r
\r
#show_more_messages:hover {\r
    filter: brightness(1.25);\r
}\r
\r
.draggable img {\r
    width: 100%;\r
    height: 100%;\r
    object-fit: cover;\r
}\r
\r
\r
@media screen and (max-width: 1000px) {\r
    .draggable {\r
        display: block;\r
        width: 100vw;\r
        height: 100vh;\r
        z-index: 9999;\r
    }\r
}\r
\r
\r
.regex-brackets {\r
    color: #FFB347;\r
}\r
\r
\r
.regex-special {\r
    color: #B0E0E6;\r
}\r
\r
\r
.regex-quantifier {\r
    color: #DDA0DD;\r
}\r
\r
\r
.regex-operator {\r
    color: #FFB6C1;\r
}\r
\r
\r
.regex-flags {\r
    color: #98FB98;\r
}\r
\r
\r
.regex-delimiter {\r
    font-weight: bold;\r
    color: #FF6961;\r
}\r
\r
\r
.regex-highlight {\r
    color: #FAF8F6;\r
}\r
\r
.popup:has(.faPicker) {\r
\r
    height: 70%;\r
\r
    .popup-content {\r
        display: flex;\r
        flex-direction: column;\r
    }\r
}\r
\r
.faPicker-container {\r
    display: flex;\r
    flex-direction: column;\r
    overflow: hidden;\r
    ;\r
}\r
\r
.faQuery-container {\r
    flex: 0 0 auto;\r
}\r
\r
.faPicker {\r
    flex: 1 1 auto;\r
    overflow: auto;\r
    gap: 1em;\r
    display: grid;\r
    grid-template-columns: repeat(auto-fill, minmax(3.5em, 1fr));\r
\r
    .menu_button {\r
        aspect-ratio: 1 / 1;\r
        font-size: 2em;\r
        height: 1lh;\r
        line-height: 1.2;\r
        padding: 0.25em;\r
        width: unset;\r
        box-sizing: content-box;\r
\r
        &.hidden {\r
            display: none;\r
        }\r
    }\r
}\r
\r
.faPicker:not(:has(:not(.hidden)))::after {\r
    content: 'No icons found';\r
    color: var(--SmartThemeBodyColor);\r
    opacity: 0.7;\r
    width: max-content;\r
}\r
\r
#AdvancedFormatting .autoSetHeight {\r
    overflow-wrap: anywhere;\r
}\r
\r
#SystemPromptColumn summary,\r
#InstructSequencesColumn summary {\r
    font-size: 0.95em;\r
    cursor: pointer;\r
}\r
\r
#SystemPromptColumn details,\r
#InstructSequencesColumn details:not(:last-of-type) {\r
    margin-bottom: 5px;\r
}\r
\r
#user_avatar_block {\r
    display: flex;\r
    flex-wrap: wrap;\r
    gap: 10px;\r
}\r
\r
\r
.model-card {\r
    display: flex;\r
    justify-content: space-between;\r
    align-items: center;\r
    padding: 5px;\r
    border: 1px solid #333;\r
    border-radius: 8px;\r
    background-color: #222;\r
    color: #fff;\r
    margin: 7px;\r
    width: calc(100% - 7px);\r
    box-sizing: border-box;\r
    transition: transform var(--animation-duration-2x) ease-in-out, background-color var(--animation-duration-2x) ease-in-out, border var(--animation-duration-2x) ease-in-out;\r
}\r
\r
.model-card .details-container {\r
    text-align: right;\r
    line-height: 0.9;\r
}\r
\r
.model-card:hover {\r
    transform: scale(1.01);\r
    background-color: #444;\r
\r
    transition: transform var(--animation-duration-2x) ease-in-out, background-color var(--animation-duration-2x) ease-in-out;\r
}\r
\r
.model-card.selected {\r
    border: 2px solid var(--okGreen70a);\r
    background-color: var(--okGreen70a);\r
}\r
\r
.model-info {\r
    flex: 1;\r
    white-space: nowrap;\r
    overflow: hidden;\r
    text-overflow: ellipsis;\r
}\r
\r
.model-title {\r
    font-size: calc(var(--mainFontSize) * 0.95);\r
    font-weight: bold;\r
    overflow: hidden;\r
}\r
\r
.model-details {\r
    display: flex;\r
    flex-direction: column;\r
    align-items: flex-end;\r
    text-align: right;\r
    min-width: 120px;\r
}\r
\r
.model-class,\r
.model-context-length,\r
.model-date-added {\r
    font-size: calc(var(--mainFontSize) * 0.75);\r
}\r
\r
.model-class,\r
.model-context-length {\r
    margin-bottom: 5px;\r
}\r
\r
#featherless_model_pagination_container .paginationjs-nav {\r
    min-width: max-content;\r
}\r
\r
#featherless_model_card_block.grid-view {\r
    grid-template-columns: repeat(2, 1fr);\r
    display: flex;\r
    flex-wrap: wrap;\r
\r
    justify-content: flex-start;\r
}\r
\r
\r
#featherless_model_card_block.grid-view .model-card {\r
    flex-direction: column;\r
    flex: 1 1 calc(50% - 30px);\r
}\r
\r
#featherless_model_search_bar {\r
    width: 15ch;\r
    flex-grow: 0;\r
    align-self: center;\r
}\r
\r
#featherless_model_sort_order {\r
    width: auto;\r
    flex-shrink: 0;\r
    align-self: center;\r
}\r
\r
#featherless_model_grid_toggle {\r
    flex-shrink: 0;\r
    width: auto;\r
    cursor: pointer;\r
}\r
\r
#featherless_category_selection,\r
#featherless_class_selection {\r
    display: flex;\r
    width: auto;\r
    align-self: center;\r
}\r
\r
@media (max-width: 768px) {\r
    .model-card {\r
        flex-direction: column;\r
        align-items: stretch;\r
    }\r
\r
    .model-info,\r
    .model-details,\r
    .model-date-added {\r
        width: 100%;\r
        text-align: left;\r
    }\r
\r
    #featherless_model_search_bar {\r
        flex: 1;\r
        flex-basis: 100%;\r
    }\r
\r
}\r
\r
\r
.alternate_grettings {\r
    display: grid;\r
    grid-template-rows: auto auto auto 1fr;\r
    max-height: 100%;\r
    overflow: hidden;\r
}\r
\r
.alternate_greetings_list {\r
    overflow-y: scroll;\r
}\r
\r
.mes_text div[data-type="assistant_note"]:has(.assistant_note_export) {\r
    display: flex;\r
    flex-direction: row;\r
    flex-wrap: nowrap;\r
    justify-content: space-between;\r
    align-items: center;\r
    gap: 5px;\r
}\r
\r
.mes_text div[data-type="assistant_note"]:has(.assistant_note_export)>.assistant_note_title {\r
    flex: 1;\r
    text-align: left;\r
}\r
\r
.oneline-dropdown label {\r
    margin-top: 3px;\r
    margin-bottom: 5px;\r
    flex-grow: 1;\r
    text-align: left;\r
}\r
\r
.oneline-dropdown select {\r
    min-width: fit-content;\r
    width: 40%;\r
}\r
\r
.multiline {\r
    white-space: pre-wrap;\r
}\r
\r
.info-block {\r
    padding: 10px 1em;\r
    margin: 1em 0;\r
    border-radius: 10px;\r
    border-left: 5px solid;\r
    background-color: var(--SmartThemeBlurTintColor);\r
    color: var(--SmartThemeBodyColor);\r
    backdrop-filter: var(--SmartThemeBackdropFilter);\r
    -webkit-backdrop-filter: var(--SmartThemeBackdropFilter);\r
}\r
\r
.info-block.hint {\r
    border-color: var(--info-color, #7fb3e8);\r
    background-color: rgba(163, 201, 241, 0.2);\r
}\r
\r
.info-block.info {\r
    border-color: var(--default-color, #e8e07f);\r
    background-color: rgba(255, 255, 224, 0.2);\r
}\r
\r
.info-block.warning {\r
    border-color: var(--warning-color, #e8a97f);\r
    background-color: rgba(241, 198, 163, 0.2);\r
\r
    font-weight: unset;\r
}\r
\r
.info-block.error {\r
    border-color: var(--error-color, #e87f7f);\r
    background-color: rgba(241, 163, 163, 0.2);\r
}\r
\r
.nanogpt_info_btn {\r
    display: inline-flex;\r
    align-items: center;\r
    justify-content: center;\r
    min-width: 1.8em;\r
    min-height: 1.8em;\r
    margin-left: 0.15em;\r
    vertical-align: middle;\r
}\r
\r
.nanogpt-credits-popup {\r
    display: grid;\r
    gap: 0.25em 1em;\r
    grid-template-columns: max-content minmax(0, 1fr);\r
    text-align: left;\r
}\r
\r
.nanogpt-credits-popup h3 {\r
    grid-column: 1 / -1;\r
    margin: 0 0 0.25em;\r
}\r
\r
.nanogpt-credits-popup div:nth-of-type(odd) {\r
    opacity: 0.8;\r
    white-space: nowrap;\r
}\r
\r
.nanogpt-credits-popup div:nth-of-type(even) {\r
    font-weight: 600;\r
    overflow-wrap: anywhere;\r
}\r
\r
@media (prefers-contrast: more) {\r
    :root {\r
        --interactable-outline-color: CanvasText;\r
        --interactable-outline-color-faint: CanvasText;\r
    }\r
\r
    .interactable:focus-visible,\r
    select:focus-visible,\r
    input:focus-visible,\r
    textarea:focus-visible {\r
        outline-width: 2px;\r
    }\r
\r
    .mes {\r
        border: 2px solid var(--SmartThemeBorderColor);\r
    }\r
\r
    .menu_button,\r
    .popup {\r
        border-width: 2px;\r
    }\r
}\r
\r
\r
#announcement-banner-host {\r
    width: var(--sheldWidth);\r
    margin: 0 auto;\r
}\r
.announcement-banner {\r
    display: flex;\r
    align-items: center;\r
    gap: 10px;\r
    padding: 6px 10px;\r
    margin: 4px 0;\r
    background: var(--SmartThemeBlurTintColor, rgba(255, 165, 0, 0.15));\r
    border-left: 4px solid var(--warning, #ffae42);\r
    border-radius: 4px;\r
}\r
.announcement-banner-title {\r
    flex: 1;\r
    overflow: hidden;\r
    text-overflow: ellipsis;\r
    white-space: nowrap;\r
}\r
.announcement-level-info { color: var(--SmartThemeBodyColor, inherit); }\r
.announcement-level-warning .announcement-level-icon { color: #ffae42; }\r
.announcement-level-critical .announcement-level-icon { color: #ff5252; }\r
.announcement-item {\r
    padding: 10px 0;\r
    border-bottom: 1px solid var(--SmartThemeBorderColor, rgba(255, 255, 255, 0.1));\r
}\r
.announcement-item:last-child { border-bottom: none; }\r
.announcement-level-tag {\r
    margin-left: auto;\r
    opacity: 0.7;\r
    text-transform: uppercase;\r
    font-size: 0.75em;\r
}\r
#announcement-bell-badge.hidden { display: none; }\r
#announcement-bell-badge {\r
    position: absolute;\r
    top: -4px;\r
    right: -4px;\r
    background: #ff5252;\r
    color: white;\r
    border-radius: 10px;\r
    padding: 0 5px;\r
    font-size: 10px;\r
    line-height: 14px;\r
    min-width: 14px;\r
    text-align: center;\r
    pointer-events: none;\r
}\r
#announcement-bell-button {\r
    display: none;\r
    position: relative;\r
}\r
#announcement-bell-button.is-active {\r
    display: inline-flex;\r
}\r
.announcement-inbox-row {\r
    padding: 8px 6px;\r
    border-bottom: 1px solid var(--SmartThemeBorderColor, rgba(255, 255, 255, 0.1));\r
    cursor: pointer;\r
}\r
.announcement-inbox-row.is-unread strong { font-weight: 700; }\r
.announcement-inbox-row.is-unread::before {\r
    content: '';\r
    display: inline-block;\r
    width: 6px;\r
    height: 6px;\r
    background: #ff5252;\r
    border-radius: 50%;\r
    margin-right: 6px;\r
    vertical-align: middle;\r
}\r
.announcement-inbox-body {\r
    padding: 8px 12px 8px 24px;\r
    opacity: 0.9;\r
}\r
.announcement-inbox-time {\r
    opacity: 0.6;\r
    margin-left: 8px;\r
}\r
.announcement-inbox-empty {\r
    padding: 24px;\r
    text-align: center;\r
    opacity: 0.7;\r
}\r
\r
\r
.cms-dialog { display: flex; flex-direction: column; gap: 8px; min-width: 480px; max-width: 720px; }\r
.cms-dialog h3 { margin: 0 0 4px 0; }\r
.cms-dialog .cms-field { display: flex; align-items: center; gap: 8px; }\r
.cms-dialog .cms-field label { min-width: 96px; }\r
.cms-dialog .cms-target-name { flex: 1 1 auto; }\r
.cms-dialog .cms-segments-list { display: flex; flex-direction: column; gap: 4px; max-height: 50vh; overflow-y: auto; padding: 4px; border: 1px solid var(--SmartThemeBorderColor); border-radius: 6px; }\r
.cms-dialog .cms-segment-row { display: flex; flex-direction: column; gap: 2px; padding: 4px 6px; background-color: var(--SmartThemeBlurTintColor); border-radius: 4px; }\r
.cms-dialog .cms-segment-row-main { display: grid; grid-template-columns: 16px 22px 100px 1fr auto 28px; align-items: center; gap: 6px; }\r
.cms-dialog .cms-segment-row-trim { display: flex; gap: 6px; align-items: center; padding-left: 44px; padding-top: 2px; font-size: 0.85em; }\r
.cms-dialog .cms-range-from, .cms-dialog .cms-range-to { width: 60px; }\r
.cms-dialog .cms-range-track { display: flex; gap: 1px; min-height: 12px; align-items: stretch; padding: 1px; background-color: var(--black30a); border-radius: 2px; }\r
.cms-dialog .cms-track-cell { flex: 1 1 auto; min-width: 4px; }\r
.cms-dialog .cms-track-cell.included { background-color: var(--SmartThemeQuoteColor); }\r
.cms-dialog .cms-track-cell.excluded { background-color: transparent; border: 1px dashed var(--SmartThemeBorderColor); }\r
.cms-dialog .cms-drag-handle { cursor: grab; user-select: none; opacity: 0.6; text-align: center; }\r
.cms-dialog .cms-drag-handle:hover { opacity: 1; }\r
.cms-dialog .cms-segment-order { font-weight: bold; opacity: 0.7; text-align: right; }\r
.cms-dialog .cms-segment-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\r
.cms-dialog .cms-segment-count { font-family: monospace; font-size: 0.85em; opacity: 0.7; }\r
.cms-dialog .cms-remove { width: 24px; height: 24px; padding: 0; line-height: 1; }\r
.cms-dialog .cms-footer-bar { display: flex; justify-content: space-between; align-items: center; padding-top: 4px; }\r
.cms-dialog .cms-total { font-size: 0.9em; opacity: 0.85; }\r
.cms-dialog .cms-notice { padding: 6px 8px; background-color: var(--black30a); border-left: 3px solid var(--SmartThemeQuoteColor); border-radius: 4px; font-size: 0.9em; display: flex; gap: 6px; align-items: flex-start; }\r
.cms-dialog .cms-notice-icon { flex: 0 0 auto; opacity: 0.85; }\r
.popup-button-ok.cms-disabled { opacity: 0.4; pointer-events: none; cursor: not-allowed; }\r
.cms-picker { display: flex; flex-direction: column; gap: 6px; max-height: 50vh; overflow-y: auto; }\r
.cms-picker h4 { margin: 0 0 4px 0; }\r
.cms-picker .cms-pick-row { display: flex; align-items: center; gap: 8px; padding: 4px 8px; cursor: pointer; border-radius: 4px; }\r
.cms-picker .cms-pick-row:hover { background-color: var(--black30a); }\r
.cms-picker .cms-pick-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1 1 auto; }\r
.cms-picker .cms-pick-count { font-family: monospace; font-size: 0.85em; opacity: 0.6; flex: 0 0 auto; }\r
.cms-dialog-split .cms-source-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 60%; }\r
.cms-dialog-split .cms-split-track-wrap { position: relative; padding: 16px 0 28px; }\r
.cms-dialog-split .cms-split-track { display: flex; gap: 1px; min-height: 12px; padding: 1px; background-color: var(--black30a); border-radius: 2px; }\r
.cms-dialog-split .cms-split-track .cms-track-cell { flex: 1 1 auto; min-width: 4px; background-color: var(--SmartThemeQuoteColor); }\r
.cms-dialog-split .cms-split-points-row { position: relative; height: 32px; margin-top: 4px; }\r
.cms-dialog-split .cms-split-point-cell { position: absolute; top: 0; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; gap: 2px; }\r
.cms-dialog-split .cms-split-point-input { width: 56px; text-align: center; }\r
.cms-dialog-split .cms-remove-point { width: 20px; height: 20px; padding: 0; line-height: 1; }\r
.cms-dialog-split .cms-split-segments-list { display: flex; flex-direction: column; gap: 4px; max-height: 30vh; overflow-y: auto; padding: 4px; border: 1px solid var(--SmartThemeBorderColor); border-radius: 6px; }\r
.cms-dialog-split .cms-split-segment-row { display: grid; grid-template-columns: 22px 1fr auto; align-items: center; gap: 6px; padding: 4px 6px; background-color: var(--SmartThemeBlurTintColor); border-radius: 4px; }\r
.cms-dialog-split .cms-split-segment-name { width: 100%; }\r
.luker-no-android .luker-android-only { display: none !important; }\r
\r
\r
.debug-menu { position: relative; display: inline-flex; }\r
.debug-menu-list {\r
    position: absolute;\r
    top: calc(100% + 4px);\r
    left: 0;\r
    z-index: 3000;\r
    display: block;\r
    min-width: 220px;\r
    max-width: calc(100vw - 16px);\r
    box-sizing: border-box;\r
    padding: 4px 0;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 6px;\r
    background-color: var(--SmartThemeBlurTintColor);\r
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.35);\r
}\r
.debug-menu-list.debug-menu-list--align-right { left: auto; right: 0; }\r
.debug-menu-list[hidden] { display: none; }\r
.debug-menu-item {\r
    display: block;\r
    padding: 6px 14px;\r
    cursor: pointer;\r
    white-space: nowrap;\r
}\r
@media (max-width: 720px) {\r
    .debug-menu-list { min-width: min(220px, calc(100vw - 16px)); }\r
    .debug-menu-item { white-space: normal; overflow-wrap: anywhere; }\r
}\r
.debug-menu-item:hover { background-color: var(--white30a); }\r
.debug-menu-item[hidden] { display: none; }\r
.debug-menu-toggle::before { content: '\\2713'; display: inline-block; width: 1.1em; visibility: hidden; }\r
.debug-menu-toggle[aria-checked="true"]::before { visibility: visible; }\r
\r
\r
.luker-native-client .luker-web-only,\r
.luker-no-self-profiler .luker-web-only { display: none !important; }\r
\r
\r
#debug-recording-indicator {\r
    position: fixed;\r
    right: 12px;\r
    bottom: 12px;\r
    z-index: 3001;\r
    padding: 4px 10px;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 999px;\r
    background-color: var(--SmartThemeBlurTintColor);\r
    color: var(--SmartThemeBodyColor);\r
    font-size: calc(var(--mainFontSize) * 0.85);\r
    pointer-events: none;\r
}\r
\r
\r
:root {\r
    --luker-logo-url: ;\r
}\r
\r
html[data-theme-luminance="light"] {\r
    --luker-logo-url: ;\r
}\r
\r
html[data-theme-luminance="light"] .welcomePanel .welcomeHeaderLogo,\r
html[data-theme-luminance="light"] .avatar img[src="img/logo.png"],\r
html[data-theme-luminance="light"] .avatar img[src="/img/logo.png"] {\r
    filter: invert(1);\r
}\r
\r
/* css/backgrounds.css */\r
#bg1 {\r
    background-repeat: no-repeat;\r
    background-attachment: fixed;\r
    background-size: cover;\r
    position: absolute;\r
    width: 100%;\r
    height: 100%;\r
    transition: background-image var(--animation-duration-3x) ease-in-out;\r
    z-index: -1;\r
}\r
\r
\r
#background_fitting {\r
    max-width: 8em;\r
}\r
\r
\r
#bg1.cover {\r
    background-size: cover;\r
    background-position: center;\r
}\r
\r
\r
#bg1.contain {\r
    background-size: contain;\r
    background-position: center;\r
    background-repeat: no-repeat;\r
}\r
\r
\r
#bg1.stretch {\r
    background-size: 100% 100%;\r
}\r
\r
\r
#bg1.center {\r
    background-size: auto;\r
    background-position: center;\r
    background-repeat: no-repeat;\r
}\r
\r
\r
.drawer-content.openDrawer.bg-drawer-layout {\r
    display: flex;\r
}\r
\r
.bg-drawer-layout {\r
    flex-direction: column;\r
    padding: 0;\r
}\r
\r
#bg-header-fixed {\r
    flex-shrink: 0;\r
    padding: 5px;\r
    background-color: var(--SmartThemeBlurTintColor);\r
    border-bottom: 1px solid var(--SmartThemeBorderColor);\r
    width: 100%;\r
}\r
\r
.bg-header-row-1,\r
.bg-header-row-2 {\r
    display: flex;\r
    gap: 5px;\r
    width: 100%;\r
    align-items: baseline;\r
}\r
\r
\r
.heading-container-with-controls {\r
    position: relative;\r
}\r
\r
.heading-container-with-controls .heading-text {\r
    margin: 10px 0;\r
}\r
\r
.heading-container-with-controls .heading-controls {\r
    position: absolute;\r
    right: 5px;\r
    top: 50%;\r
    transform: translateY(-50%);\r
    display: flex;\r
    gap: 5px;\r
}\r
\r
#bg_menu_content,\r
#bg_custom_content {\r
    display: grid;\r
    gap: 5px;\r
    width: 100%;\r
    grid-template-columns: repeat(var(--bg-thumb-columns, 5), 1fr);\r
}\r
\r
#bg-filter {\r
    font-size: calc(var(--mainFontSize) * 0.95);\r
}\r
\r
#bg-sort {\r
    width: auto;\r
    max-width: 6em;\r
    flex-shrink: 0;\r
}\r
\r
\r
.bg_example:hover .BGSampleTitle {\r
    opacity: 1;\r
}\r
\r
.bg_example .mobile-only-menu-toggle,\r
.bg_folder_tile .mobile-only-menu-toggle {\r
    display: none;\r
}\r
\r
.bg_example {\r
    cursor: pointer;\r
    box-shadow: 0 0 7px var(--black50a);\r
    position: relative;\r
    overflow: hidden;\r
    border-radius: 8px;\r
    border: 0px solid transparent;\r
    outline: 2px solid var(--SmartThemeBorderColor);\r
    outline-offset: -1px;\r
\r
    height: auto;\r
    aspect-ratio: 16 / 9;\r
}\r
\r
.bg_example:focus-visible {\r
    outline-offset: inherit;\r
    outline-color: var(--interactable-outline-color);\r
}\r
\r
.bg_example.locked-background {\r
    outline: 2px solid var(--golden);\r
    outline-offset: 0;\r
}\r
\r
.bg_example.locked-background::after,\r
.bg_example.selected-background::before,\r
#Backgrounds.bg-selection-mode #bg_menu_content .bg_example.folder-group-selected::before {\r
    font-family: 'StarPort Symbols';\r
    font-weight: 900;\r
    position: absolute;\r
    z-index: 4;\r
    filter: drop-shadow(0 1px 3px rgba(0, 0, 0, 0.8));\r
    pointer-events: none;\r
}\r
\r
.bg_example.selected-background::before,\r
#Backgrounds.bg-selection-mode #bg_menu_content .bg_example.folder-group-selected::before {\r
    content: '\\f00c';\r
    top: 5px;\r
    color: var(--white100);\r
    font-size: calc(var(--mainFontSize) * 0.9);\r
}\r
\r
.bg_example.locked-background::after {\r
    content: '\\f023';\r
    bottom: 5px;\r
    right: 5px;\r
    color: var(--golden);\r
    filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.8));\r
    font-size: calc(var(--mainFontSize) * 0.8);\r
}\r
\r
.bg_example:not(.locked-background) .jg-unlock,\r
.bg_example.locked-background .jg-lock {\r
    display: none;\r
}\r
\r
.bg_example.selected-background {\r
    outline: 2px solid white;\r
    outline-offset: 0;\r
}\r
\r
.bg_example.selected-background::before {\r
    left: 5px;\r
}\r
\r
#bg_selection_mode_button.active {\r
    color: var(--golden);\r
}\r
\r
#bg_group_select_count {\r
    font-weight: 700;\r
}\r
\r
#Backgrounds.bg-selection-mode #bg_menu_content .bg_example .jg-menu {\r
    display: none;\r
}\r
\r
#Backgrounds.bg-selection-mode #bg_menu_content .bg_example.folder-group-selected {\r
    outline: 2px solid var(--interactable-outline-color);\r
    outline-offset: 0;\r
}\r
\r
#Backgrounds.bg-selection-mode #bg_menu_content .bg_example.folder-group-selected::before {\r
    right: 5px;\r
}\r
\r
.bg_example .jg-menu {\r
    display: flex;\r
    position: absolute;\r
    top: 2px;\r
    right: 2px;\r
    background-color: rgba(0, 0, 0, 0.5);\r
    border-radius: 5px;\r
    padding: 3px 3px;\r
    z-index: 3;\r
    backdrop-filter: blur(4px);\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    justify-items: center;\r
    align-items: center;\r
\r
    opacity: 0;\r
    visibility: hidden;\r
    transform: scale(0.9);\r
    transform-origin: center;\r
    transition: opacity var(--animation-duration) ease-out, visibility var(--animation-duration) ease-out, transform var(--animation-duration) ease-out;\r
}\r
\r
.bg_example:hover .jg-menu,\r
.bg_example:focus-within .jg-menu {\r
    opacity: 1;\r
    visibility: visible;\r
    transform: scale(1);\r
}\r
\r
.bg_example .jg-button {\r
    display: flex;\r
    width: 24px;\r
    height: 24px;\r
    align-items: center;\r
    justify-content: center;\r
    color: white;\r
    padding: 5px;\r
    font-size: 1.1em;\r
    border-radius: 5px;\r
    transition: background-color var(--animation-duration) ease;\r
}\r
\r
.bg_example .jg-button:hover {\r
    background-color: rgba(255, 255, 255, 0.2);\r
}\r
\r
\r
#bg-scroll-top {\r
    position: absolute;\r
    bottom: 20px;\r
    right: 20px;\r
    width: 42px;\r
    height: 42px;\r
    background: var(--SmartThemeBlurTintColor);\r
    color: var(--SmartThemeBodyColor);\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 50%;\r
    cursor: pointer;\r
    z-index: 10;\r
    font-size: 18px;\r
    display: inline-flex;\r
    align-items: center;\r
    justify-content: center;\r
    opacity: 0;\r
    transition: opacity var(--animation-duration) ease;\r
    pointer-events: none;\r
}\r
\r
#bg-scroll-top.visible {\r
    opacity: 1;\r
    pointer-events: auto;\r
}\r
\r
#bg-scroll-top:hover {\r
    filter: brightness(150%);\r
    outline: 1px solid var(--interactable-outline-color);\r
}\r
\r
#bg-scroll-top .fa-solid {\r
    margin: 0;\r
    padding: 0;\r
    line-height: 1;\r
}\r
\r
.thumbnail-clipper {\r
    position: absolute;\r
    top: -2px;\r
    left: -2px;\r
    right: -2px;\r
    bottom: -2px;\r
    overflow: hidden;\r
    border-radius: inherit;\r
    background-size: cover;\r
    background-position: center;\r
}\r
\r
.bg_example:not([custom="true"]) .jg-copy,\r
.bg_example[custom="true"] .jg-edit {\r
    display: none;\r
}\r
\r
\r
.bg_example .BGSampleTitle {\r
    position: absolute;\r
    bottom: 0;\r
    left: 0;\r
    right: 0;\r
    background: linear-gradient(transparent, rgba(0, 0, 0, 0.9));\r
    color: var(--SmartThemeBodyColor);\r
    font-size: 0.9em;\r
    font-weight: 600;\r
    padding: 0px 6px 2px;\r
    text-align: center;\r
    white-space: nowrap;\r
    overflow: hidden;\r
    text-overflow: ellipsis;\r
    opacity: 0;\r
    transition: opacity var(--animation-duration) ease-in-out;\r
    pointer-events: none;\r
    border-radius: 0 0 8px 8px;\r
}\r
\r
.bg_example:hover .BGSampleTitle,\r
.bg_example:focus-within .BGSampleTitle {\r
    opacity: 1;\r
}\r
\r
#bg_tabs {\r
    display: flex;\r
    flex-direction: column;\r
    flex-grow: 1;\r
    height: 100%;\r
    overflow-y: hidden;\r
    gap: 5px;\r
}\r
\r
#bg_tabs .bg_tabs_list {\r
    display: flex;\r
    flex-direction: row;\r
    gap: 5px;\r
    background: none;\r
    border: none;\r
    margin: 5px 0;\r
    padding: 0;\r
    padding-right: 4em;\r
    position: relative;\r
}\r
\r
#bg_tabs .bg_tabs_list .bg_tab_button {\r
    display: flex;\r
    align-items: center;\r
    justify-content: center;\r
    text-align: center;\r
    min-width: 8em;\r
    list-style: none;\r
    color: var(--SmartThemeBodyColor);\r
    background-color: var(--SmartThemeBlurTintColor);\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 5px;\r
    padding: 0;\r
    cursor: pointer;\r
    font-weight: 600;\r
    margin: 0 !important;\r
    filter: none;\r
    opacity: 0.8;\r
    transition: opacity var(--animation-duration-2x);\r
}\r
\r
#bg_tabs .bg_tabs_list .bg_tab_button:hover {\r
    opacity: 1;\r
}\r
\r
#bg_tabs .bg_tabs_list .bg_tab_button.ui-tabs-active {\r
    background-color: color-mix(in srgb, var(--SmartThemeQuoteColor) 33%, var(--SmartThemeBlurTintColor) 66%);\r
}\r
\r
#bg_tabs.ui-widget-content {\r
    border: none !important;\r
}\r
\r
#bg_tabs .bg_tabs_list::before,\r
#bg_tabs .bg_tabs_list::after {\r
    display: none;\r
}\r
\r
#bg_tabs .bg_tabs_list .bg_tab_button a {\r
    width: 100%;\r
    height: 100%;\r
    padding: 3px 5px;\r
    cursor: pointer;\r
    color: var(--SmartThemeBodyColor);\r
}\r
\r
#bg_tabs .bg_tab_panel {\r
    flex-grow: 1;\r
    height: 100%;\r
    overflow-y: auto;\r
    padding: 10px;\r
}\r
\r
#bg_custom_content:not(:empty)~#bg_chat_hint {\r
    display: none;\r
}\r
\r
.bg_folder_grid.bg_list {\r
    display: grid;\r
    gap: 5px;\r
    width: 100%;\r
    grid-template-columns: repeat(calc(var(--bg-thumb-columns, 5) + 2), 1fr);\r
    margin-bottom: 10px;\r
}\r
\r
.bg_folder_grid:empty {\r
    display: none;\r
}\r
\r
.bg_folder_tile {\r
    cursor: pointer;\r
    position: relative;\r
    overflow: hidden;\r
    border-radius: 8px;\r
    height: auto;\r
    aspect-ratio: 1 / 1;\r
    outline: 2px solid var(--SmartThemeBorderColor);\r
    outline-offset: -1px;\r
    box-shadow: 0 0 7px var(--black50a);\r
    display: flex;\r
    flex-direction: column;\r
    align-items: center;\r
    justify-content: center;\r
    background-color: var(--SmartThemeBlurTintColor);\r
    transition: filter var(--animation-duration) ease;\r
}\r
\r
.bg_folder_tile:hover {\r
    filter: brightness(1.1);\r
}\r
\r
.bg_folder_tile_cover {\r
    position: absolute;\r
    top: 0;\r
    left: 0;\r
    right: 0;\r
    bottom: 0;\r
    background-size: cover;\r
    background-position: center;\r
    border-radius: inherit;\r
}\r
\r
.bg_folder_tile_overlay {\r
    position: absolute;\r
    bottom: 0;\r
    left: 0;\r
    right: 0;\r
    background: linear-gradient(transparent, rgba(0, 0, 0, 0.85));\r
    color: var(--SmartThemeBodyColor);\r
    padding: 6px 8px 4px;\r
    display: flex;\r
    align-items: center;\r
    gap: 5px;\r
    font-size: 0.85em;\r
    font-weight: 600;\r
    pointer-events: none;\r
    border-radius: 0 0 8px 8px;\r
}\r
\r
.bg_folder_tile_overlay i {\r
    font-size: 0.9em;\r
    opacity: 0.8;\r
}\r
\r
.bg_folder_tile_name {\r
    white-space: nowrap;\r
    overflow: hidden;\r
    text-overflow: ellipsis;\r
}\r
\r
\r
.bg_folder_tile .bg_folder_tile_menu {\r
    display: flex;\r
    position: absolute;\r
    top: 2px;\r
    right: 2px;\r
    background-color: rgba(0, 0, 0, 0.5);\r
    border-radius: 5px;\r
    padding: 3px;\r
    z-index: 3;\r
    backdrop-filter: blur(4px);\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    align-items: center;\r
\r
    opacity: 0;\r
    visibility: hidden;\r
    transform: scale(0.9);\r
    transform-origin: center;\r
    transition: opacity var(--animation-duration) ease-out, visibility var(--animation-duration) ease-out, transform var(--animation-duration) ease-out;\r
}\r
\r
.bg_folder_tile:hover .bg_folder_tile_menu,\r
.bg_folder_tile:focus-within .bg_folder_tile_menu {\r
    opacity: 1;\r
    visibility: visible;\r
    transform: scale(1);\r
}\r
\r
.bg_folder_tile .jg-button {\r
    display: flex;\r
    width: 24px;\r
    height: 24px;\r
    align-items: center;\r
    justify-content: center;\r
    color: white;\r
    padding: 5px;\r
    font-size: 1.1em;\r
    border-radius: 5px;\r
    transition: background-color var(--animation-duration) ease;\r
}\r
\r
.bg_folder_tile .jg-button:hover {\r
    background-color: rgba(255, 255, 255, 0.2);\r
}\r
\r
\r
.bg_new_folder_tile {\r
    border: 2px dashed var(--SmartThemeBorderColor);\r
    outline: none;\r
    color: var(--SmartThemeBodyColor);\r
    opacity: 0.6;\r
    gap: 6px;\r
    font-size: 0.85em;\r
    font-weight: 600;\r
}\r
\r
.bg_new_folder_tile:hover {\r
    opacity: 1;\r
    transform: scale(1.03);\r
}\r
\r
\r
.bg_folder_breadcrumb {\r
    display: flex;\r
    align-items: center;\r
    gap: 8px;\r
    padding: 5px 0;\r
    margin-bottom: 5px;\r
}\r
\r
.bg_current_folder_name {\r
    font-weight: 600;\r
    font-size: 1em;\r
    color: var(--SmartThemeBodyColor);\r
    white-space: nowrap;\r
    overflow: hidden;\r
    text-overflow: ellipsis;\r
}\r
\r
#Backgrounds:not(.in-folder-view) .jg-set-cover {\r
    display: none !important;\r
}\r
\r
#Backgrounds.in-folder-view .jg-set-cover {\r
    display: flex !important;\r
}\r
\r
\r
.bg_example[custom="true"] .jg-folder,\r
.bg_example[custom="true"] .jg-set-cover {\r
    display: none !important;\r
}\r
\r
/* css/tags.css */\r
#bulk_tags_div,\r
#tags_div {\r
    min-width: 0;\r
}\r
\r
.tag_controls {\r
    display: flex;\r
    flex-direction: row;\r
    gap: 5px;\r
    align-items: center;\r
}\r
\r
.tag_view_item {\r
    display: flex;\r
    flex-direction: row;\r
    align-items: center;\r
    gap: 6px;\r
    margin-bottom: 5px;\r
}\r
\r
.tag_view_name {\r
    text-align: left;\r
}\r
\r
.tag_view_counter {\r
    text-align: right;\r
    flex: 1;\r
}\r
\r
.tag_view_color_picker {\r
    position: relative;\r
}\r
\r
.tag_view_color_picker .link_icon {\r
    position: absolute;\r
    top: 50%;\r
    right: 0px;\r
    opacity: 0.5;\r
}\r
\r
.tag_delete {\r
    padding: 2px 4px;\r
    color: var(--SmartThemeBodyColor) !important;\r
}\r
\r
.tag {\r
    border-radius: 5px;\r
    border-style: solid;\r
    border-width: 1px;\r
    box-sizing: border-box;\r
    color: var(--SmartThemeBodyColor);\r
    background-color: var(--black30a);\r
    border-color: var(--white50a);\r
    padding: 0.1rem 0.2rem;\r
    font-size: calc(var(--mainFontSize) - 5%);\r
    display: flex;\r
    flex-direction: row;\r
    align-items: center;\r
    position: relative;\r
    gap: 10px;\r
    width: fit-content;\r
    min-width: 0;\r
    text-shadow: none !important;\r
}\r
\r
.rm_tag_filter .tag:not(.actionable) {\r
    display: none;\r
}\r
\r
.tag.tag-absent {\r
    text-decoration: line-through;\r
}\r
\r
.tag.actionable {\r
    border-radius: 50%;\r
    aspect-ratio: 1 / 1;\r
    min-height: calc(var(--mainFontSize) * 2);\r
    min-width: calc(var(--mainFontSize) * 2);\r
    font-size: calc(var(--mainFontSize) * 1);\r
    padding: 0;\r
    display: flex;\r
    justify-content: center;\r
    align-items: center;\r
}\r
\r
.tag.actionable.clearAllFilters {\r
    border: 0;\r
    background: none;\r
}\r
\r
.tag.placeholder-expander {\r
    cursor: alias;\r
    border: 0;\r
}\r
\r
.tagListHint {\r
    align-self: center;\r
    display: flex;\r
    margin-right: 10px;\r
}\r
\r
.tag_remove {\r
    cursor: pointer;\r
}\r
\r
.tags {\r
    display: flex;\r
    flex-direction: row;\r
    flex-wrap: wrap;\r
    justify-content: flex-start;\r
    gap: 0.2rem;\r
    align-items: flex-end;\r
}\r
\r
#bulkTagsList,\r
#tagList.tags {\r
    margin: 5px 0;\r
}\r
\r
#bulkTagsList,\r
#tagList .tag,\r
#groupTagList .tag {\r
    opacity: 0.6;\r
}\r
\r
#tagList .tag:has(.tag_remove:hover) {\r
    opacity: 1;\r
}\r
\r
#tagList .tag:has(.tag_remove:hover) .tag_name {\r
    opacity: 0.6;\r
}\r
\r
.tags.tags_inline {\r
    opacity: 0.6;\r
    column-gap: 0.2rem;\r
    row-gap: 0.2rem;\r
    justify-content: flex-start;\r
    max-height: 66%;\r
    overflow: hidden;\r
    flex-basis: 100%;\r
}\r
\r
.tag_name {\r
    text-overflow: ellipsis;\r
    overflow: hidden;\r
    text-align: left;\r
    white-space: nowrap;\r
    text-shadow: none !important;\r
}\r
\r
.tags_inline .tag {\r
    font-size: calc(var(--mainFontSize) - 15%);\r
    padding: 0 0.15rem;\r
}\r
\r
.rm_tag_controls {\r
    display: flex;\r
    column-gap: 10px;\r
    row-gap: 5px;\r
    flex-direction: row;\r
    flex-wrap: wrap;\r
    align-items: flex-start;\r
    margin-top: 5px;\r
    max-height: 40dvh;\r
    overflow-y: auto;\r
}\r
\r
.rm_tag_filter .tag {\r
    cursor: pointer;\r
    opacity: 0.6;\r
    filter: brightness(0.8);\r
}\r
\r
.rm_tag_filter .tag.actionable {\r
    transition: opacity var(--animation-duration-2x);\r
}\r
\r
.rm_tag_filter .tag:hover {\r
    opacity: 1;\r
    filter: brightness(1);\r
}\r
\r
.tags_view {\r
    margin: 0;\r
    aspect-ratio: 1 / 1;\r
}\r
\r
.tag.selected {\r
    opacity: 1 !important;\r
    filter: none !important;\r
}\r
\r
.tag.excluded {\r
    opacity: 1 !important;\r
    filter: saturate(0.4) !important;\r
    border: 1px solid red;\r
}\r
\r
.tag.excluded::after {\r
    position: absolute;\r
    height: calc(var(--mainFontSize)*1.5);\r
    left: 0;\r
    right: 0;\r
    content: "\\d7";\r
    pointer-events: none;\r
    font-size: calc(var(--mainFontSize) *3);\r
    color: red;\r
    line-height: calc(var(--mainFontSize)*1.3);\r
    text-align: center;\r
    text-shadow: 1px 1px 0px black,\r
        -1px -1px 0px black,\r
        -1px 1px 0px black,\r
        1px -1px 0px black;\r
    opacity: 1;\r
}\r
\r
.tag_as_folder.right_menu_button {\r
    filter: brightness(75%) saturate(0.6);\r
    margin-right: 5px;\r
}\r
\r
.tag_as_folder.right_menu_button:hover,\r
.tag_as_folder.right_menu_button.flash {\r
    filter: brightness(150%) saturate(0.6);\r
}\r
\r
.tag_as_folder.right_menu_button.no_folder {\r
    filter: brightness(25%) saturate(0.25);\r
}\r
\r
.tag_as_folder.right_menu_button .tag_folder_indicator {\r
    position: absolute;\r
    top: calc(var(--mainFontSize) * -0.5);\r
    right: calc(var(--mainFontSize) * -0.5);\r
    font-size: calc(var(--mainFontSize) * 1);\r
    line-height: calc(var(--mainFontSize) * 1.3);\r
    text-align: center;\r
    text-shadow: 1px 1px 0px black,\r
        -1px -1px 0px black,\r
        -1px 1px 0px black,\r
        1px -1px 0px black;\r
    opacity: 1;\r
}\r
\r
.tag.indicator::after {\r
    position: absolute;\r
    top: calc(var(--mainFontSize) * -0.5);\r
    right: -2px;\r
    content: "\\25CF";\r
    font-size: calc(var(--mainFontSize) * 1);\r
    color: var(--SmartThemeBodyColor);\r
    line-height: calc(var(--mainFontSize) * 1.3);\r
    text-align: center;\r
    text-shadow: 1px 1px 0px black,\r
        -1px -1px 0px black,\r
        -1px 1px 0px black,\r
        1px -1px 0px black;\r
    opacity: 1;\r
}\r
\r
.rm_tag_bogus_drilldown {\r
    height: calc(var(--mainFontSize)* 2 - 2);\r
}\r
\r
.rm_tag_bogus_drilldown .tag:not(:first-child) {\r
    position: relative;\r
    margin-left: 1em;\r
}\r
\r
.rm_tag_bogus_drilldown .tag:not(:first-child)::before {\r
    font-family: 'StarPort Symbols';\r
    content: "\\f054";\r
    position: absolute;\r
    left: -1em;\r
    top: auto;\r
    color: var(--SmartThemeBodyColor);\r
    text-shadow: 1px 1px 0px black,\r
        -1px -1px 0px black,\r
        -1px 1px 0px black,\r
        1px -1px 0px black;\r
    opacity: 1;\r
}\r
\r
.bogus_folder_select_back .avatar {\r
    display: none !important;\r
}\r
\r
.bogus_folder_select_back .bogus_folder_back_placeholder {\r
    min-height: calc(var(--mainFontSize)*2);\r
    width: var(--avatar-base-width);\r
    justify-content: center;\r
}\r
\r
/* css/promptmanager.css */\r
#completion_prompt_manager .caution {\r
    color: var(--fullred);\r
}\r
\r
\r
#completion_prompt_manager #completion_prompt_manager_list {\r
    display: flex;\r
    flex-direction: column;\r
    min-height: 200px;\r
    gap: 1px;\r
    background: color-mix(in srgb, var(--SmartThemeBorderColor) 30%, transparent);\r
    border-radius: 8px;\r
    overflow: hidden;\r
}\r
\r
\r
#completion_prompt_manager .completion_prompt_manager_list_separator hr {\r
    grid-column-start: 1;\r
    grid-column-end: 4;\r
    width: 100%;\r
    margin: 0;\r
    background: color-mix(in srgb, var(--SmartThemeBorderColor) 50%, transparent);\r
    min-height: 1px;\r
    border: none;\r
}\r
\r
\r
#completion_prompt_manager #completion_prompt_manager_list li {\r
    display: grid;\r
    grid-template-columns: minmax(0, 4fr) auto 32px;\r
    margin-bottom: 0;\r
    width: 100%;\r
}\r
\r
\r
#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt .completion_prompt_manager_prompt_name .fa-solid {\r
    color: color-mix(in srgb, var(--SmartThemeBodyColor) 50%, transparent);\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt .completion_prompt_manager_prompt_name .fa-solid[data-role] {\r
    vertical-align: unset;\r
    margin-left: 0;\r
}\r
\r
\r
#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt_invisible {\r
    display: none;\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt_visible {\r
    display: grid;\r
}\r
\r
\r
#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_list_head .prompt_manager_prompt_tokens,\r
#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt .prompt_manager_prompt_tokens {\r
    font-size: calc(var(--mainFontSize) * 0.85);\r
    text-align: right;\r
    opacity: 0.7;\r
    font-variant-numeric: tabular-nums;\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt .prompt_manager_prompt_controls {\r
    text-align: right;\r
}\r
\r
\r
#completion_prompt_manager .completion_prompt_manager_list_head {\r
    padding: 0.45em 0.65em 0.35em;\r
    font-size: calc(var(--mainFontSize) * 0.82);\r
    text-transform: uppercase;\r
    letter-spacing: 0.04em;\r
    opacity: 0.6;\r
    font-weight: 600;\r
    background: color-mix(in srgb, var(--SmartThemeBlurTintColor) 90%, transparent);\r
}\r
\r
\r
#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt {\r
    align-items: stretch;\r
    border: none;\r
    border-left: 3px solid transparent;\r
    grid-template-columns: minmax(0, 1fr) auto 3em;\r
    grid-template-rows: auto auto;\r
    padding: 0.5em 0.65em;\r
    column-gap: 0.4em;\r
    row-gap: 0.4em;\r
    background: color-mix(in srgb, var(--SmartThemeBlurTintColor) 95%, transparent);\r
    transition: background-color var(--animation-duration-2x), border-color var(--animation-duration-2x);\r
    contain: layout style;\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt:hover {\r
    background: color-mix(in srgb, var(--SmartThemeBodyColor) 6%, var(--SmartThemeBlurTintColor));\r
}\r
\r
\r
#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt .prompt_manager_prompt_controls {\r
    display: flex;\r
    justify-content: flex-end;\r
    align-items: center;\r
    gap: 0.25em;\r
    font-size: calc(var(--mainFontSize) * 1.1);\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt .prompt_manager_prompt_controls > span {\r
    display: inline-flex;\r
    align-items: center;\r
    justify-content: center;\r
    flex: 0 0 auto;\r
    height: 1.2em;\r
    width: 1.2em;\r
}\r
\r
\r
#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt .prompt_manager_prompt_controls > span.prompt-manager-detach-action,\r
#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt .prompt_manager_prompt_controls > span.prompt-manager-edit-action,\r
#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt .prompt_manager_prompt_controls > span.prompt-manager-plugin-extra-action {\r
    cursor: pointer;\r
    transition: opacity var(--animation-duration-2x) ease-in-out;\r
    opacity: 0.4;\r
}\r
\r
\r
@media (hover: hover) and (pointer: fine) {\r
    #completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt .prompt_manager_prompt_controls > span.prompt-manager-detach-action,\r
    #completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt .prompt_manager_prompt_controls > span.prompt-manager-edit-action,\r
    #completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt .prompt_manager_prompt_controls > span.prompt-manager-plugin-extra-action {\r
        opacity: 0;\r
    }\r
\r
    #completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt:hover .prompt_manager_prompt_controls > span.prompt-manager-detach-action,\r
    #completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt:hover .prompt_manager_prompt_controls > span.prompt-manager-edit-action,\r
    #completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt:hover .prompt_manager_prompt_controls > span.prompt-manager-plugin-extra-action {\r
        opacity: 0.5;\r
    }\r
\r
    #completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt .prompt_manager_prompt_controls > span[class*='prompt-manager-']:hover {\r
        opacity: 1;\r
    }\r
}\r
\r
\r
#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt .prompt_manager_prompt_controls > span.prompt-manager-toggle-action {\r
    cursor: pointer;\r
    transition: opacity var(--animation-duration-2x) ease-in-out, color var(--animation-duration-2x);\r
    opacity: 0.6;\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt .prompt_manager_prompt_controls > span.prompt-manager-toggle-action:hover {\r
    opacity: 1;\r
}\r
\r
#completion_prompt_manager_popup #completion_prompt_manager_popup_edit,\r
#completion_prompt_manager_popup #completion_prompt_manager_popup_chathistory_edit,\r
#completion_prompt_manager_popup #completion_prompt_manager_popup_dialogueexamples_edit,\r
#completion_prompt_manager_popup #completion_prompt_manager_popup_inspect {\r
    display: none;\r
    padding: 0.5em;\r
    height: 100%;\r
    display: flex;\r
    flex-direction: column;\r
}\r
\r
#completion_prompt_manager_popup .completion_prompt_manager_popup_entry {\r
    padding: 0.5em;\r
    flex: 1;\r
}\r
\r
#completion_prompt_manager_popup .completion_prompt_manager_popup_entry_form {\r
    height: 100%;\r
    display: flex;\r
    flex-direction: column;\r
}\r
\r
.completion_prompt_manager_popup_entry_form .select2-container {\r
    margin: 5px 0;\r
}\r
\r
#completion_prompt_manager_popup .completion_prompt_manager_popup_entry_form_control:has(#completion_prompt_manager_popup_entry_form_prompt) {\r
    flex: 1;\r
    display: flex;\r
    flex-direction: column;\r
}\r
\r
#completion_prompt_manager_popup #completion_prompt_manager_popup_entry_form_prompt {\r
    flex: 1;\r
}\r
\r
#completion_prompt_manager_popup #completion_prompt_manager_popup_inspect .completion_prompt_manager_popup_entry {\r
    padding: 0.5em;\r
}\r
\r
#completion_prompt_manager_popup #completion_prompt_manager_popup_entry_form_inspect_list {\r
    margin-top: 1em;\r
}\r
\r
#completion_prompt_manager_popup .completion_prompt_manager_prompt {\r
    margin: 1em 0;\r
    padding: 0.5em;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
}\r
\r
#completion_prompt_manager_popup .completion_prompt_manager_prompt.completion_prompt_manager_search_hit {\r
    border-color: color-mix(in srgb, var(--SmartThemeQuoteColor) 60%, var(--SmartThemeBorderColor));\r
    box-shadow: 0 0 0 1px color-mix(in srgb, var(--SmartThemeQuoteColor) 25%, transparent);\r
}\r
\r
#completion_prompt_manager_popup .prompt-manager-search-hit-badge {\r
    display: inline-block;\r
    margin-left: 0.5em;\r
    padding: 0.1em 0.45em;\r
    border-radius: 999px;\r
    font-size: 0.8em;\r
    line-height: 1.4;\r
    color: var(--SmartThemeBodyColor);\r
    background: color-mix(in srgb, var(--SmartThemeQuoteColor) 18%, transparent);\r
}\r
\r
#completion_prompt_manager_popup .completion_prompt_manager_popup_header {\r
    display: flex;\r
    justify-content: space-between;\r
    align-items: center;\r
}\r
\r
#completion_prompt_manager_popup #completion_prompt_manager_popup_close_button {\r
    font-size: 1em;\r
    padding: 0.5em;\r
}\r
\r
.completion_prompt_manager_popup_entry_form_control {\r
    margin-top: 1em;\r
}\r
\r
#prompt-manager-reset-character,\r
#completion_prompt_manager_popup .completion_prompt_manager_popup_entry_form_footer #completion_prompt_manager_popup_entry_form_reset {\r
    color: rgb(220 173 16);\r
}\r
\r
#completion_prompt_manager_popup .completion_prompt_manager_popup_entry_form_footer #completion_prompt_manager_popup_entry_form_close,\r
#completion_prompt_manager_popup .completion_prompt_manager_popup_entry_form_footer #completion_prompt_manager_popup_entry_form_reset,\r
#completion_prompt_manager_popup .completion_prompt_manager_popup_entry_form_footer #completion_prompt_manager_popup_entry_form_save {\r
    font-size: 1.25em;\r
    padding: 0.5em;\r
}\r
\r
#completion_prompt_manager_popup .completion_prompt_manager_popup_entry_form_row {\r
    align-items: flex-start;\r
    flex-wrap: wrap;\r
}\r
\r
#completion_prompt_manager_popup .completion_prompt_manager_popup_entry_form_row > .completion_prompt_manager_popup_entry_form_control {\r
    flex: 1 1 12rem;\r
    min-width: 12rem;\r
}\r
\r
#completion_prompt_manager_popup #completion_prompt_manager_popup_entry_form_name {\r
    field-sizing: content;\r
    min-height: 4.5em;\r
    overflow-y: hidden;\r
    resize: vertical;\r
}\r
\r
#completion_prompt_manager_popup .completion_prompt_manager_popup_entry_form_control #completion_prompt_manager_popup_entry_form_prompt {\r
    min-height: 200px;\r
}\r
\r
#completion_prompt_manager_popup .completion_prompt_manager_popup_entry .completion_prompt_manager_popup_entry_form_footer {\r
    display: flex;\r
    justify-content: space-between;\r
    margin-top: 1em;\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt_draggable {\r
    cursor: auto;\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt_name {\r
    align-items: start;\r
    column-gap: 0.35em;\r
    display: grid;\r
    grid-column: 1 / -1;\r
    grid-template-columns: auto minmax(0, 1fr);\r
    line-height: 1.35;\r
    min-width: 0;\r
    padding-right: 0;\r
    row-gap: 0.15em;\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt_name .prompt-manager-name-leading {\r
    align-items: center;\r
    align-self: center;\r
    display: inline-flex;\r
    justify-content: center;\r
    min-height: 1.35em;\r
    min-width: 1.25em;\r
    padding-top: 0;\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt_name .prompt-manager-name-leading-placeholder {\r
    opacity: 0;\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt_name .prompt-manager-name-body {\r
    align-items: start;\r
    column-gap: 0.35em;\r
    display: grid;\r
    grid-template-columns: minmax(0, 1fr) auto;\r
    min-width: 0;\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt_name .prompt-manager-name-text {\r
    display: block;\r
    grid-column: 1;\r
    min-width: 0;\r
    overflow-wrap: anywhere;\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt_name .prompt-manager-name-meta {\r
    align-self: center;\r
    align-items: center;\r
    column-gap: 0.35em;\r
    display: flex;\r
    flex-wrap: wrap;\r
    grid-column: 2;\r
    justify-content: flex-end;\r
    justify-self: end;\r
    min-width: 0;\r
    row-gap: 0.15em;\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt_name .prompt-manager-inspect-action {\r
    color: var(--SmartThemeBodyColor);\r
    cursor: pointer;\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt_name .prompt-manager-inspect-action:hover {\r
    text-decoration: underline;\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list .prompt-manager-actions-cell {\r
    align-self: center;\r
    grid-column: 2;\r
    justify-self: end;\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list .prompt-manager-tokens-cell {\r
    align-self: center;\r
    grid-column: 3;\r
    justify-self: end;\r
}\r
\r
\r
#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt_name .prompt-manager-plugin-extra-badge {\r
    margin-left: 0;\r
    padding: 0.05em 0.35em;\r
    border-radius: 999px;\r
    border: 1px solid var(--white20a);\r
    color: var(--SmartThemeQuoteColor);\r
    font-size: 0.72em;\r
    text-transform: uppercase;\r
}\r
\r
\r
#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt_disabled .completion_prompt_manager_prompt_name,\r
#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt_disabled .completion_prompt_manager_prompt_name .prompt-manager-inspect-action {\r
    color: color-mix(in srgb, var(--SmartThemeBodyColor) 35%, transparent);\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt:not(.completion_prompt_manager_prompt_disabled) .prompt-manager-toggle-action {\r
    color: var(--SmartThemeQuoteColor);\r
}\r
\r
\r
#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt.completion_prompt_manager_prompt_disabled {\r
    border: none;\r
    border-left: 3px solid color-mix(in srgb, var(--SmartThemeBorderColor) 60%, transparent);\r
    opacity: 0.65;\r
}\r
\r
\r
#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt:not(.completion_prompt_manager_prompt_disabled) {\r
    border-left-color: color-mix(in srgb, var(--SmartThemeQuoteColor) 50%, transparent);\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt .mes_edit {\r
    margin-left: 0.5em;\r
}\r
\r
\r
#completion_prompt_manager .completion_prompt_manager_error {\r
    padding: 0.75em 1em;\r
    border: 1px solid var(--fullred);\r
    border-left: 3px solid var(--fullred);\r
    border-radius: 6px;\r
    margin-top: 0.75em;\r
    margin-bottom: 0.5em;\r
    background: color-mix(in srgb, var(--fullred) 8%, var(--SmartThemeBlurTintColor));\r
    font-size: calc(var(--mainFontSize) * 0.9);\r
}\r
\r
\r
#completion_prompt_manager .completion_prompt_manager_header {\r
    display: flex;\r
    flex-direction: row;\r
    justify-content: space-between;\r
    align-items: center;\r
    color: color-mix(in srgb, var(--SmartThemeBodyColor) 60%, transparent);\r
    margin-top: 0.5em;\r
    margin-bottom: 0.35em;\r
    padding: 0 0.25em;\r
    width: 100%;\r
    font-size: calc(var(--mainFontSize) * 0.9);\r
}\r
\r
#completion_prompt_manager .completion_prompt_manager_header div {\r
    margin-top: 0;\r
    width: fit-content;\r
    font-variant-numeric: tabular-nums;\r
}\r
\r
#completion_prompt_manager .completion_prompt_manager_header_advanced {\r
    display: flex;\r
    align-items: center;\r
    margin-right: 0.25em;\r
    font-weight: 600;\r
}\r
\r
#completion_prompt_manager .completion_prompt_manager_header_advanced span {\r
    flex-direction: column;\r
    justify-content: center;\r
    margin-left: 0.25em;\r
    transition: var(--animation-duration-2x) ease-in-out;\r
}\r
\r
#completion_prompt_manager .completion_prompt_manager_header_advanced span.fa-solid {\r
    display: inherit;\r
}\r
\r
\r
#completion_prompt_manager .completion_prompt_manager_search {\r
    margin: 0.25em 0.25em 0.5em 0.25em;\r
}\r
\r
#completion_prompt_manager .completion_prompt_manager_search_controls {\r
    align-items: center;\r
    display: flex;\r
    flex-wrap: wrap;\r
    gap: 8px;\r
}\r
\r
#completion_prompt_manager .completion_prompt_manager_search_controls input {\r
    flex: 1 1 220px;\r
    min-width: 0;\r
    border-radius: 6px;\r
}\r
\r
#completion_prompt_manager .prompt_manager_search_toggle_label {\r
    align-items: center;\r
    flex: 0 0 auto;\r
    white-space: nowrap;\r
}\r
\r
#completion_prompt_manager .prompt_manager_search_help_button {\r
    flex: 0 0 auto;\r
    min-width: 2.25rem;\r
    padding-left: 0.65rem;\r
    padding-right: 0.65rem;\r
}\r
\r
#completion_prompt_manager .prompt_manager_search_help_button i {\r
    pointer-events: none;\r
}\r
\r
.prompt_manager_search_syntax_help {\r
    display: flex;\r
    flex-direction: column;\r
    gap: 0.75rem;\r
}\r
\r
.prompt_manager_search_syntax_section {\r
    display: flex;\r
    flex-direction: column;\r
    gap: 0.5rem;\r
}\r
\r
.prompt_manager_search_syntax_section h4 {\r
    margin: 0;\r
}\r
\r
.prompt_manager_search_syntax_table_wrap {\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 10px;\r
    overflow: hidden;\r
}\r
\r
.prompt_manager_search_syntax_table {\r
    border-collapse: collapse;\r
    width: 100%;\r
}\r
\r
.prompt_manager_search_syntax_table th,\r
.prompt_manager_search_syntax_table td {\r
    border-bottom: 1px solid color-mix(in srgb, var(--SmartThemeBorderColor) 72%, transparent);\r
    padding: 0.65rem 0.8rem;\r
    text-align: left;\r
    vertical-align: top;\r
}\r
\r
.prompt_manager_search_syntax_table thead th {\r
    background: color-mix(in srgb, var(--SmartThemeBlurTintColor) 86%, transparent);\r
    font-size: 0.82rem;\r
    font-weight: 600;\r
}\r
\r
.prompt_manager_search_syntax_table tbody tr:last-child td {\r
    border-bottom: none;\r
}\r
\r
.prompt_manager_search_syntax_table code {\r
    white-space: nowrap;\r
}\r
\r
@media (max-width: 700px) {\r
    .prompt_manager_search_syntax_table_wrap {\r
        border: none;\r
        overflow: visible;\r
    }\r
\r
    .prompt_manager_search_syntax_table,\r
    .prompt_manager_search_syntax_table tbody,\r
    .prompt_manager_search_syntax_table tr,\r
    .prompt_manager_search_syntax_table td {\r
        display: block;\r
        width: 100%;\r
    }\r
\r
    .prompt_manager_search_syntax_table thead {\r
        display: none;\r
    }\r
\r
    .prompt_manager_search_syntax_table tbody {\r
        display: flex;\r
        flex-direction: column;\r
        gap: 0.6rem;\r
    }\r
\r
    .prompt_manager_search_syntax_table tr {\r
        background: color-mix(in srgb, var(--SmartThemeBlurTintColor) 50%, transparent);\r
        border: 1px solid var(--SmartThemeBorderColor);\r
        border-radius: 10px;\r
        overflow: hidden;\r
    }\r
\r
    .prompt_manager_search_syntax_table td {\r
        border: none;\r
        padding: 0.55rem 0.75rem;\r
    }\r
\r
    .prompt_manager_search_syntax_table td + td {\r
        border-top: 1px solid color-mix(in srgb, var(--SmartThemeBorderColor) 72%, transparent);\r
    }\r
\r
    .prompt_manager_search_syntax_table td::before {\r
        color: var(--SmartThemeQuoteColor);\r
        content: attr(data-label);\r
        display: block;\r
        font-size: 0.74rem;\r
        font-weight: 600;\r
        margin-bottom: 0.3rem;\r
        opacity: 0.9;\r
    }\r
\r
    .prompt_manager_search_syntax_table code {\r
        white-space: normal;\r
        word-break: break-word;\r
    }\r
}\r
\r
\r
#completion_prompt_manager .completion_prompt_manager_footer {\r
    display: flex;\r
    flex-direction: row;\r
    justify-content: flex-end;\r
    align-items: center;\r
    gap: 0.35em;\r
    padding: 0.35em 0.25em 0;\r
    width: 100%;\r
}\r
\r
#completion_prompt_manager .completion_prompt_manager_footer a {\r
    font-size: 12px;\r
    opacity: 0.7;\r
    transition: opacity var(--animation-duration-2x);\r
}\r
\r
#completion_prompt_manager .completion_prompt_manager_footer a:hover {\r
    opacity: 1;\r
}\r
\r
#completion_prompt_manager .completion_prompt_manager_important a {\r
    font-weight: 600;\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt .completion_prompt_manager_prompt_name .fa-solid.prompt-manager-overridden {\r
    margin-left: 0;\r
    color: var(--SmartThemeQuoteColor);\r
    cursor: pointer;\r
    opacity: 0.8;\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list .completion_prompt_manager_prompt .prompt-manager-marker-handle {\r
    cursor: grab;\r
    touch-action: none;\r
    -webkit-touch-callout: none;\r
    -webkit-user-select: none;\r
    -webkit-user-drag: none;\r
    user-select: none;\r
}\r
\r
#completion_prompt_manager_footer_append_prompt {\r
    font-size: 1em;\r
}\r
\r
#prompt-manager-export-format-popup {\r
    padding: 0.25em;\r
    display: none;\r
}\r
\r
#prompt-manager-export-format-popup[data-show] {\r
    display: block;\r
}\r
\r
#completion_prompt_manager_popup {\r
    margin-top: 0;\r
}\r
\r
\r
#completion_prompt_manager_popup {\r
    overflow-y: auto;\r
    height: calc(100% - var(--topBarBlockSize));\r
    position: absolute;\r
    margin-left: auto;\r
    margin-right: auto;\r
    left: 0;\r
    right: 0;\r
    top: var(--topBarBlockSize);\r
    box-shadow: 0 4px 24px color-mix(in srgb, var(--SmartThemeShadowColor) 60%, transparent);\r
    padding: 1.25em;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    flex-direction: column;\r
    z-index: 3010 !important;\r
    border-radius: 0 0 12px 12px;\r
    background-color: var(--SmartThemeBlurTintColor);\r
    backdrop-filter: var(--SmartThemeBackdropFilter);\r
    -webkit-backdrop-filter: var(--SmartThemeBackdropFilter);\r
}\r
\r
#prompt-manager-export-format-popup {\r
    display: none;\r
}\r
\r
.prompt-manager-export-format-popup-flex {\r
    display: flex;\r
    flex-direction: column;\r
}\r
\r
.prompt-manager-export-format-popup-flex .row {\r
    display: flex;\r
    justify-content: space-between;\r
}\r
\r
.prompt-manager-export-format-popup-flex a,\r
.prompt-manager-export-format-popup-flex span {\r
    display: flex;\r
    margin: auto 0;\r
    justify-content: space-between;\r
}\r
\r
@media screen and (max-width: 412px) {\r
    #completion_prompt_manager_popup {\r
        max-width: 100%;\r
    }\r
}\r
\r
@media screen and (max-width: 640px) {\r
    #completion_prompt_manager_popup .completion_prompt_manager_popup_entry_form_row > .completion_prompt_manager_popup_entry_form_control {\r
        min-width: 100%;\r
    }\r
}\r
\r
.completion_prompt_manager_popup_entry_form_control:has(#completion_prompt_manager_popup_entry_form_prompt:disabled)>div:first-child::after {\r
    content: attr(external_piece_text);\r
    display: block;\r
    width: 100%;\r
    font-weight: 500;\r
    text-align: center;\r
}\r
\r
.completion_prompt_manager_popup_entry_form_control #completion_prompt_manager_popup_entry_form_prompt:disabled {\r
    visibility: hidden;\r
}\r
\r
#completion_prompt_manager_popup_entry_source_block {\r
    display: flex;\r
    justify-content: center;\r
}\r
\r
\r
\r
\r
#completion_prompt_manager #completion_prompt_manager_list li.prompt-manager-group {\r
    display: grid;\r
    grid-template-columns: auto minmax(0, 1fr) auto 3em;\r
    align-items: center;\r
    column-gap: 0.5em;\r
    padding: 0.45em 0.65em;\r
    cursor: pointer;\r
    user-select: none;\r
    background: color-mix(in srgb, var(--SmartThemeBlurTintColor) 80%, transparent);\r
    border-left: 3px solid var(--SmartThemeQuoteColor);\r
    transition: background-color var(--animation-duration-2x);\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list li.prompt-manager-group:hover {\r
    background: color-mix(in srgb, var(--SmartThemeBodyColor) 8%, var(--SmartThemeBlurTintColor));\r
}\r
\r
\r
#completion_prompt_manager #completion_prompt_manager_list li.prompt-manager-group.is-drop-target {\r
    background: color-mix(in srgb, var(--SmartThemeQuoteColor) 22%, var(--SmartThemeBlurTintColor));\r
    border-left-color: var(--SmartThemeQuoteColor);\r
    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--SmartThemeQuoteColor) 60%, transparent);\r
}\r
\r
\r
#completion_prompt_manager #completion_prompt_manager_list li.prompt-manager-group-end {\r
    height: 1px;\r
    min-height: 0;\r
    padding: 0;\r
    margin: 0;\r
    border: 0;\r
    background: transparent;\r
    list-style: none;\r
    opacity: 0;\r
}\r
#completion_prompt_manager #completion_prompt_manager_list li.prompt-manager-group-end-hidden {\r
    display: none;\r
}\r
\r
\r
.prompt-manager-group-toggle {\r
    font-size: 0.7em;\r
    opacity: 0.6;\r
    transition: transform 0.2s ease, opacity 0.15s;\r
    width: 1em;\r
    text-align: center;\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list li.prompt-manager-group:hover .prompt-manager-group-toggle {\r
    opacity: 1;\r
}\r
\r
li.prompt-manager-group.expanded .prompt-manager-group-toggle {\r
    transform: rotate(90deg);\r
}\r
\r
\r
.prompt-manager-group-info {\r
    display: flex;\r
    align-items: center;\r
    gap: 0.4em;\r
    min-width: 0;\r
    overflow: hidden;\r
}\r
\r
.prompt-manager-group-icon {\r
    font-size: 0.85em;\r
    opacity: 0.6;\r
    flex-shrink: 0;\r
}\r
\r
.prompt-manager-group-name {\r
    font-weight: 600;\r
    font-size: calc(var(--mainFontSize) * 0.92);\r
    white-space: nowrap;\r
    overflow: hidden;\r
    text-overflow: ellipsis;\r
}\r
\r
.prompt-manager-group-count {\r
    font-size: calc(var(--mainFontSize) * 0.8);\r
    opacity: 0.5;\r
    flex-shrink: 0;\r
}\r
\r
\r
.prompt-manager-group-actions {\r
    display: flex;\r
    align-items: center;\r
    gap: 0.4em;\r
    justify-content: flex-end;\r
}\r
\r
.prompt-manager-group-actions > span {\r
    cursor: pointer;\r
    opacity: 0.4;\r
    transition: opacity var(--animation-duration-2x);\r
    font-size: calc(var(--mainFontSize) * 0.9);\r
}\r
\r
.prompt-manager-group-actions > span:hover {\r
    opacity: 1;\r
}\r
\r
\r
@media (hover: hover) and (pointer: fine) {\r
    .prompt-manager-group-actions > span:not(.prompt-manager-group-toggle-all) {\r
        opacity: 0;\r
    }\r
\r
    li.prompt-manager-group:hover .prompt-manager-group-actions > span {\r
        opacity: 0.5;\r
    }\r
\r
    li.prompt-manager-group .prompt-manager-group-actions > span:hover {\r
        opacity: 1;\r
    }\r
}\r
\r
\r
.prompt-manager-group-tokens {\r
    font-size: calc(var(--mainFontSize) * 0.85);\r
    text-align: right;\r
    opacity: 0.7;\r
    font-variant-numeric: tabular-nums;\r
}\r
\r
\r
#completion_prompt_manager #completion_prompt_manager_list li.prompt-manager-group-child {\r
\r
    border-left-width: 2px;\r
}\r
\r
\r
#completion_prompt_manager #completion_prompt_manager_list li.prompt-manager-group-child-hidden {\r
    display: none;\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list li.prompt-manager-group.prompt-manager-group-hidden {\r
    display: none;\r
}\r
\r
\r
.prompt-manager-group-edit-toolbar {\r
    display: flex;\r
    align-items: center;\r
    justify-content: space-between;\r
    padding: 0.5em 0.65em;\r
    gap: 0.5em;\r
    background: color-mix(in srgb, var(--SmartThemeQuoteColor) 10%, var(--SmartThemeBlurTintColor));\r
    border: 1px solid color-mix(in srgb, var(--SmartThemeQuoteColor) 30%, transparent);\r
    border-radius: 6px;\r
    margin: 0.25em 0.25em 0.5em;\r
    overflow: hidden;\r
    min-width: 0;\r
}\r
\r
.prompt-manager-group-edit-toolbar-info {\r
    display: flex;\r
    flex-direction: row;\r
    align-items: center;\r
    gap: 0.5em;\r
    font-size: calc(var(--mainFontSize) * 0.9);\r
    font-weight: 600;\r
    white-space: nowrap;\r
}\r
\r
.prompt-manager-group-edit-toolbar-info .fa-object-group {\r
    color: var(--SmartThemeQuoteColor);\r
}\r
\r
.prompt-manager-group-edit-label {\r
    white-space: nowrap;\r
}\r
\r
.prompt-manager-group-edit-selected-count {\r
    font-weight: 400;\r
    opacity: 0.7;\r
}\r
\r
.prompt-manager-group-edit-warning {\r
    color: var(--fullred);\r
    font-size: calc(var(--mainFontSize) * 0.82);\r
    font-weight: 400;\r
}\r
\r
.prompt-manager-group-edit-toolbar-actions {\r
    display: flex;\r
    align-items: center;\r
    gap: 0.35em;\r
    flex-wrap: wrap;\r
    min-width: 0;\r
}\r
\r
.prompt-manager-group-edit-toolbar-actions .menu_button {\r
    white-space: nowrap;\r
    flex-shrink: 0;\r
}\r
\r
.prompt-manager-group-edit-toolbar-actions .menu_button i {\r
    margin-right: 0.25em;\r
}\r
\r
.prompt-manager-group-edit-toolbar-actions .menu_button span {\r
    white-space: nowrap;\r
}\r
\r
.prompt-manager-group-edit-separator {\r
    width: 1px;\r
    height: 1.2em;\r
    background: color-mix(in srgb, var(--SmartThemeQuoteColor) 30%, transparent);\r
    margin: 0 0.15em;\r
    flex-shrink: 0;\r
}\r
\r
\r
.prompt-manager-group-select {\r
    cursor: pointer;\r
    opacity: 0.5;\r
    transition: opacity 0.1s, color 0.1s;\r
    font-size: 1em;\r
}\r
\r
.prompt-manager-group-select.selected {\r
    color: var(--SmartThemeQuoteColor);\r
    opacity: 1;\r
}\r
\r
\r
.prompt-manager-group-indicator {\r
    position: absolute;\r
    left: 0;\r
    top: 0;\r
    bottom: 0;\r
    width: 3px;\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list li.prompt-manager-group-editing {\r
    position: relative;\r
}\r
\r
\r
.prompt-manager-group-indicator[data-group-color="0"] { background: #5b8def; }\r
.prompt-manager-group-indicator[data-group-color="1"] { background: #4ecdc4; }\r
.prompt-manager-group-indicator[data-group-color="2"] { background: #f7b731; }\r
.prompt-manager-group-indicator[data-group-color="3"] { background: #e056a0; }\r
.prompt-manager-group-indicator[data-group-color="4"] { background: #a78bfa; }\r
.prompt-manager-group-indicator[data-group-color="5"] { background: #f97316; }\r
.prompt-manager-group-indicator[data-group-color="6"] { background: #22d3ee; }\r
.prompt-manager-group-indicator[data-group-color="7"] { background: #84cc16; }\r
\r
\r
.prompt-manager-group-header-btn {\r
    cursor: pointer;\r
    font-size: calc(var(--mainFontSize) * 0.9);\r
    padding: 0.15em 0.5em;\r
    border-radius: 4px;\r
    display: inline-flex !important;\r
    flex-direction: row !important;\r
    align-items: center;\r
    gap: 0.3em;\r
    color: var(--SmartThemeQuoteColor);\r
    text-decoration: none;\r
    white-space: nowrap;\r
    flex-shrink: 0;\r
    margin: 0;\r
    width: auto !important;\r
}\r
\r
.prompt-manager-group-header-btn span {\r
    flex-direction: row !important;\r
    white-space: nowrap;\r
}\r
\r
.prompt-manager-header-right {\r
    display: flex;\r
    flex-direction: row !important;\r
    align-items: center;\r
    gap: 0.5em;\r
    flex-shrink: 0;\r
    white-space: nowrap;\r
}\r
\r
.prompt-manager-header-token-count {\r
    white-space: nowrap;\r
    flex-shrink: 0;\r
}\r
\r
\r
.prompt-manager-group-toggle-all.all-enabled {\r
    color: var(--SmartThemeQuoteColor);\r
}\r
\r
\r
.prompt-manager-group-edit-label {\r
    display: flex;\r
    align-items: center;\r
    gap: 0.5em;\r
    padding: 0.35em 0.65em 0.35em 0.85em;\r
    position: relative;\r
    font-size: calc(var(--mainFontSize) * 0.85);\r
    font-weight: 600;\r
    opacity: 0.7;\r
    background: color-mix(in srgb, var(--SmartThemeBlurTintColor) 70%, transparent);\r
}\r
\r
.prompt-manager-group-edit-label-name {\r
    display: flex;\r
    align-items: center;\r
    gap: 0.35em;\r
    flex: 1;\r
    min-width: 0;\r
    overflow: hidden;\r
    text-overflow: ellipsis;\r
    white-space: nowrap;\r
}\r
\r
.prompt-manager-group-edit-label-actions {\r
    display: flex;\r
    align-items: center;\r
    gap: 0.4em;\r
}\r
\r
.prompt-manager-group-edit-label-actions > span {\r
    cursor: pointer;\r
    opacity: 0.5;\r
    transition: opacity var(--animation-duration-2x);\r
}\r
\r
.prompt-manager-group-edit-label-actions > span:hover {\r
    opacity: 1;\r
}\r
\r
\r
#completion_prompt_manager #completion_prompt_manager_list li.prompt-manager-group-editing {\r
    display: grid;\r
    grid-template-columns: auto auto minmax(0, 1fr);\r
    align-items: center;\r
    column-gap: 0.5em;\r
    padding: 0.45em 0.65em;\r
    position: relative;\r
    cursor: pointer;\r
    transition: background-color var(--animation-duration-2x);\r
}\r
\r
#completion_prompt_manager #completion_prompt_manager_list li.prompt-manager-group-editing:hover {\r
    background: color-mix(in srgb, var(--SmartThemeBodyColor) 6%, var(--SmartThemeBlurTintColor));\r
}\r
\r
\r
\r
\r
.prompt-manager-group-edit-toggle {\r
    width: 16px;\r
    text-align: center;\r
    flex-shrink: 0;\r
    cursor: pointer;\r
    transition: transform 0.2s ease;\r
    font-size: var(--font-size-sm, 0.85em);\r
    opacity: 0.6;\r
}\r
.prompt-manager-group-edit-toggle:hover {\r
    opacity: 1;\r
}\r
.prompt-manager-group-edit-label.collapsed .prompt-manager-group-edit-toggle {\r
    transform: rotate(0deg);\r
}\r
.prompt-manager-group-edit-label:not(.collapsed) .prompt-manager-group-edit-toggle {\r
    transform: rotate(90deg);\r
}\r
\r
.prompt-manager-group-editing-hidden {\r
    display: none !important;\r
}\r
\r
\r
.prompt-manager-group-subgroup {\r
    opacity: 0.5;\r
    cursor: pointer;\r
    margin-left: 0.5em;\r
}\r
.prompt-manager-group-subgroup:hover {\r
    opacity: 1;\r
}\r
\r
/* css/st-tailwind.css */\r
.text_warning {\r
    color: rgb(220 173 16);\r
}\r
\r
.text_danger {\r
    color: var(--fullred);\r
}\r
\r
.highlighted {\r
    color: black;\r
    background-color: yellow;\r
    text-shadow: none !important;\r
}\r
\r
.m-t-0 {\r
    margin-top: 0;\r
}\r
\r
.m-t-1 {\r
    margin-top: 1em;\r
}\r
\r
.m-t-2 {\r
    margin-top: 2em;\r
}\r
\r
.m-t-3 {\r
    margin-top: 3em;\r
}\r
\r
.m-t-4 {\r
    margin-top: 4em;\r
}\r
\r
.m-t-5 {\r
    margin-top: 5em;\r
}\r
\r
.m-b-1 {\r
    margin-bottom: 1em;\r
}\r
\r
.m-b-2 {\r
    margin-bottom: 2em;\r
}\r
\r
.m-b-3 {\r
    margin-bottom: 3em;\r
}\r
\r
.m-b-4 {\r
    margin-bottom: 4em;\r
}\r
\r
.m-b-5 {\r
    margin-bottom: 5em;\r
}\r
\r
.tooltip {\r
    cursor: help;\r
}\r
\r
.margin-bot-10px,\r
.marginBot10 {\r
    margin-bottom: 10px !important;\r
}\r
\r
.marginTop10 {\r
    margin-top: 10px !important;\r
}\r
\r
.marginBot5 {\r
    margin-bottom: 5px !important;\r
}\r
\r
.marginTop5 {\r
    margin-top: 5px !important;\r
}\r
\r
.marginTopBot5 {\r
    margin-top: 5px !important;\r
    margin-bottom: 5px !important;\r
}\r
\r
.margin5 {\r
    margin: 5px;\r
}\r
\r
.marginLeft5 {\r
    margin-left: 5px;\r
}\r
\r
.overflowYAuto {\r
    overflow-y: auto;\r
}\r
\r
.heightMinContent {\r
    height: min-content;\r
}\r
\r
.justifySpaceBetween {\r
    justify-content: space-between;\r
}\r
\r
.justifySpaceEvenly {\r
    justify-content: space-evenly;\r
}\r
\r
.justifySpaceAround {\r
    justify-content: space-around;\r
}\r
\r
.alignitemsflexstart {\r
    align-items: flex-start !important;\r
}\r
\r
.alignItemsFlexEnd {\r
    align-items: flex-end !important;\r
}\r
\r
.alignItemsBaseline {\r
    align-items: baseline !important;\r
}\r
\r
.alignSelfStart {\r
    align-self: start;\r
}\r
\r
.gap0 {\r
    gap: 0 !important;\r
}\r
\r
.gap3px {\r
    gap: 3px !important;\r
}\r
\r
.gap5px {\r
    gap: 5px !important;\r
}\r
\r
.gap10px {\r
    gap: 10px !important;\r
}\r
\r
.gap10h20v {\r
    gap: 10px 20px !important;\r
}\r
\r
.gap10h5v {\r
    gap: 5px 10px !important;\r
}\r
\r
.wide10pMinFit {\r
    width: 10%;\r
    min-width: fit-content;\r
}\r
\r
.wide100pLess70px {\r
    width: calc(100% - 70px);\r
}\r
\r
.wideMax100px {\r
    max-width: 100px;\r
}\r
\r
.width100px {\r
    width: 100px;\r
}\r
\r
.widthUnset {\r
    width: unset;\r
}\r
\r
.no-border {\r
    border: none !important;\r
}\r
\r
.no-shadow {\r
    box-shadow: none !important;\r
}\r
\r
.height100p {\r
    height: 100%;\r
}\r
\r
.height100pSpaceEvenly {\r
    align-content: space-evenly;\r
    height: 100%;\r
}\r
\r
.height32px {\r
    height: 32px;\r
}\r
\r
.TxtLrgBoldCenter {\r
    text-align: center;\r
    font-size: large;\r
    font-weight: 600;\r
}\r
\r
.textAlignCenter {\r
    text-align: center;\r
}\r
\r
.margin-right-10px {\r
    margin-right: 10px;\r
}\r
\r
\r
.success {\r
    color: green;\r
}\r
\r
.failure {\r
    color: red;\r
}\r
\r
.optional {\r
    color: lightgray;\r
}\r
\r
.monospace {\r
    font-family: var(--monoFontFamily);\r
}\r
\r
.expander {\r
    flex-grow: 1;\r
}\r
\r
.redOverlayGlow {\r
    color: #800;\r
    opacity: 0.8 !important;\r
    text-shadow: none !important;\r
}\r
\r
.width100p {\r
    width: 100%;\r
}\r
\r
.flex {\r
    display: flex;\r
}\r
\r
.flexBasis100p {\r
    flex-basis: 100%;\r
}\r
\r
.flexBasis50p {\r
    flex-basis: 50%\r
}\r
\r
.flexBasis25p {\r
    flex-basis: 25%\r
}\r
\r
.flexBasis200px {\r
    flex-basis: 200px\r
}\r
\r
.flexBasis48p {\r
    flex-basis: 48%\r
}\r
\r
.flexBasis30p {\r
    flex-basis: 30%;\r
}\r
\r
.flex-container {\r
    display: flex;\r
    gap: 5px;\r
    flex-wrap: wrap;\r
}\r
\r
.flexNoGap {\r
    gap: unset !important;\r
}\r
\r
.flexGrow {\r
    flex-grow: 1;\r
}\r
\r
.flexShrink {\r
    flex-shrink: 1\r
}\r
\r
.flexWrap {\r
    flex-wrap: wrap;\r
}\r
\r
.flexnowrap,\r
.flexNoWrap {\r
    flex-wrap: nowrap;\r
}\r
\r
.inline-flex {\r
    display: inline-flex;\r
}\r
\r
.inline-block {\r
    display: inline-block;\r
}\r
\r
.alignitemscenter,\r
.alignItemsCenter {\r
    align-items: center;\r
}\r
\r
.alignitemsstart,\r
.alignItemsStart {\r
    align-items: start;\r
}\r
\r
.overflow-hidden {\r
    overflow: hidden;\r
    white-space: nowrap;\r
    text-overflow: ellipsis;\r
}\r
\r
.maxWidth200px {\r
    max-width: 200px;\r
}\r
\r
.alignContentFlexStart {\r
    align-content: flex-start;\r
}\r
\r
.alignContentCenter {\r
    align-content: center;\r
}\r
\r
.overflowHidden {\r
    overflow: hidden;\r
}\r
\r
.overflowYScroll {\r
    overflow-y: scroll;\r
}\r
\r
.padding0 {\r
    padding: 0;\r
}\r
\r
.padding5 {\r
    padding: 5px;\r
}\r
\r
.padding10 {\r
    padding: 10px;\r
}\r
\r
.margin0 {\r
    margin: 0;\r
}\r
\r
.margin0auto {\r
    margin: 0 auto;\r
}\r
\r
.margin-r5 {\r
    margin-right: 5px;\r
}\r
\r
.margin-r2 {\r
    margin-right: 2px;\r
}\r
\r
.flexAuto {\r
    flex: auto;\r
}\r
\r
.flex0 {\r
    flex: 0;\r
}\r
\r
.flex1 {\r
    flex: 1;\r
}\r
\r
.flex2 {\r
    flex: 2 !important;\r
}\r
\r
.flex3 {\r
    flex: 3;\r
}\r
\r
.flex4 {\r
    flex: 4;\r
}\r
\r
.flexFlowColumn {\r
    flex-flow: column;\r
}\r
\r
.flexFlowRow {\r
    flex-flow: row;\r
}\r
\r
.wideMinContent {\r
    width: min-content;\r
}\r
\r
.flexWide50p {\r
    flex: 50%;\r
}\r
\r
.wide25p {\r
    width: 25%;\r
}\r
\r
.wide30p {\r
    width: 30% !important;\r
}\r
\r
.justifyLeft {\r
    text-align: start;\r
    justify-content: left;\r
    margin-left: unset;\r
}\r
\r
.justifyCenter {\r
    justify-content: center;\r
    margin: 0 auto;\r
}\r
\r
.justifyContentSpaceAround {\r
    justify-content: space-around;\r
}\r
\r
.justifyContentFlexStart {\r
    justify-content: flex-start;\r
}\r
\r
.justifyContentFlexEnd {\r
    justify-content: flex-end;\r
}\r
\r
.spaceEvenly {\r
    justify-content: space-evenly;\r
}\r
\r
.spaceBetween {\r
    justify-content: space-between;\r
}\r
\r
.widthNatural {\r
    width: unset !important;\r
    min-width: unset !important;\r
    max-width: unset !important;\r
}\r
\r
.widthFreeExpand {\r
    width: -webkit-fill-available;\r
    width: -moz-available;\r
}\r
\r
.wide100p {\r
    width: 100%;\r
}\r
\r
.wide50p {\r
    width: 50%;\r
}\r
\r
.wide50px {\r
    width: 50px;\r
}\r
\r
.indent20p {\r
    margin-left: 20px;\r
}\r
\r
.textarea_compact {\r
    font-size: calc(var(--mainFontSize) * 0.95);\r
    line-height: 1.2;\r
}\r
\r
.hoverglow {\r
    transition: opacity var(--animation-duration-2x);\r
}\r
\r
.hoverglow:hover {\r
    opacity: 1 !important;\r
    cursor: pointer;\r
}\r
\r
input:disabled,\r
textarea:disabled {\r
    cursor: not-allowed;\r
    filter: brightness(0.5);\r
}\r
\r
#AdvancedFormatting .disabled {\r
    filter: brightness(0.5);\r
}\r
\r
.debug-red {\r
    border: 1px solid red !important;\r
}\r
\r
.debug-yellow {\r
    border: 1px solid yellow !important;\r
}\r
\r
.debug-green {\r
    border: 1px solid green !important;\r
}\r
\r
.debug-blue {\r
    border: 1px solid blue !important;\r
}\r
\r
.debug-purple {\r
    border: 1px solid purple !important;\r
}\r
\r
.fontsize120p {\r
    font-size: calc(var(--mainFontSize) * 1.2) !important;\r
}\r
\r
.fontsize90p {\r
    font-size: calc(var(--mainFontSize) * 0.9) !important;\r
}\r
\r
.fontsize80p {\r
    font-size: calc(var(--mainFontSize) * 0.8) !important;\r
}\r
\r
.fontsize60p {\r
    font-size: calc(var(--mainFontSize) * 0.6) !important;\r
}\r
\r
.paddingBottom5px {\r
    padding: unset;\r
    padding-bottom: 5px;\r
}\r
\r
.paddingTopBot5 {\r
    padding: 5px 0;\r
}\r
\r
.paddingLeftRight5 {\r
    padding: 0 5px;\r
}\r
\r
.heightFitContent {\r
    height: fit-content;\r
}\r
\r
.widthFitContent {\r
    width: fit-content;\r
    min-width: fit-content;\r
}\r
\r
.flexGap2 {\r
    gap: 2px;\r
}\r
\r
.flexGap5 {\r
    gap: 5px;\r
}\r
\r
.flexGap10 {\r
    gap: 10px;\r
}\r
\r
.opacity50p {\r
    opacity: 0.5\r
}\r
\r
.grayscale {\r
    filter: grayscale(100%);\r
}\r
\r
.opacity1 {\r
    opacity: 1 !important;\r
}\r
\r
.circleborder30px {\r
    right: 30px;\r
    top: 10px;\r
    position: absolute;\r
    border: 1px solid var(--SmartThemeBodyColor);\r
    border-radius: 100%;\r
    aspect-ratio: 1 / 1;\r
    height: 30px;\r
    text-align: center;\r
    padding: 5px;\r
}\r
\r
ul.li-padding-b-1 li {\r
    padding-bottom: 1em;\r
}\r
\r
ul.li-padding-b-2 li {\r
    padding-bottom: 2em;\r
}\r
\r
ul.li-padding-b-5 li {\r
    padding-bottom: 5em;\r
}\r
\r
ul.li-padding-bot5 li {\r
    padding-bottom: 5px;\r
}\r
\r
ul.li-padding-bot10 li {\r
    padding-bottom: 10px;\r
}\r
\r
.wordBreakAll {\r
    word-break: break-all;\r
}\r
\r
/* css/rm-groups.css */\r
.group_pagination {\r
    display: flex;\r
    justify-content: center;\r
    align-items: center;\r
}\r
\r
#rm_group_chats_block .tag.filterByFolder,\r
#rm_group_chats_block .tag.filterByGroups {\r
    display: none;\r
}\r
\r
#rm_button_group_chats h2 {\r
    margin-top: auto;\r
    margin-bottom: auto;\r
    color: rgb(188, 193, 200, 1);\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    ;\r
    background-color: rgba(0, 0, 0, 0.3);\r
    padding: 6px;\r
    border-radius: 10px;\r
}\r
\r
#rm_group_chats_block {\r
    display: none;\r
    align-items: flex-start;\r
    padding: 0 5px;\r
    overflow-y: auto;\r
}\r
\r
#rm_group_chats_block h3,\r
#rm_group_chats_block h5 {\r
    margin-top: 5px;\r
    margin-bottom: 5px;\r
}\r
\r
#rm_group_buttons>div {\r
    display: flex;\r
    flex-direction: column;\r
}\r
\r
#rm_group_buttons .checkbox {\r
    display: flex;\r
}\r
\r
#rm_group_buttons .checkbox h4 {\r
    display: inline-block;\r
}\r
\r
#rm_group_buttons>input {\r
\r
    cursor: pointer;\r
    user-select: none;\r
}\r
\r
#rm_group_buttons>input:disabled {\r
    filter: brightness(0.3);\r
    cursor: unset;\r
}\r
\r
#rm_group_buttons textarea {\r
    margin: 0px;\r
    min-width: 200px;\r
}\r
\r
#rm_group_members,\r
#rm_group_add_members {\r
    margin-top: 0.25rem;\r
    margin-bottom: 0.5rem;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 10px;\r
    background-color: var(--black30a);\r
    padding: 2px;\r
}\r
\r
#rm_group_buttons_expander {\r
    flex-grow: 1;\r
}\r
\r
#rm_group_delete {\r
    color: rgb(190, 0, 0);\r
}\r
\r
#rm_group_members:empty {\r
    width: 100%;\r
    padding: 0.5em 0;\r
}\r
\r
#rm_group_members:empty::before {\r
    content: attr(group_empty_text);\r
\r
    font-weight: bolder;\r
    width: 100%;\r
    height: 100%;\r
    display: flex;\r
    justify-content: center;\r
    align-items: center;\r
    opacity: 0.8;\r
}\r
\r
#rm_group_add_members:empty {\r
    width: 100%;\r
}\r
\r
#rm_group_add_members_header {\r
    display: flex;\r
    flex-direction: row;\r
    width: 100%;\r
    column-gap: 10px;\r
}\r
\r
#rm_group_add_members_header input {\r
    flex: 1;\r
    width: 100%;\r
}\r
\r
#rm_group_add_members:empty::before {\r
    content: attr(no_characters_text);\r
\r
    font-weight: bolder;\r
    width: 100%;\r
    height: 100%;\r
    display: flex;\r
    justify-content: center;\r
    align-items: center;\r
    opacity: 0.8;\r
}\r
\r
.group_member_icon {\r
    display: flex;\r
    column-gap: 10px;\r
    align-items: center;\r
    justify-content: end;\r
    flex-grow: 1;\r
}\r
\r
.group_member {\r
    display: flex;\r
    flex-direction: row;\r
    align-items: center;\r
    width: 100%;\r
    padding: 5px;\r
    border-radius: 10px;\r
}\r
\r
.group_member .group_member_name {\r
    flex-grow: 1;\r
    margin-left: 10px;\r
    overflow: hidden;\r
    text-overflow: ellipsis;\r
    width: calc(100% - 110px);\r
    display: flex;\r
    gap: 5px;\r
    height: 100%;\r
    flex-direction: column;\r
    justify-content: center;\r
}\r
\r
.group_member_icon .flex-container {\r
    gap: 0px;\r
}\r
\r
#rm_group_members .right_menu_button,\r
#rm_group_add_members .right_menu_button {\r
    padding: 0px;\r
    height: 20px;\r
    display: flex;\r
    align-items: center;\r
}\r
\r
#rm_group_members .right_menu_button[data-action="speak"],\r
#rm_group_members .group_member:not(.disabled) .right_menu_button[data-action="disable"] {\r
    opacity: 0.4;\r
    filter: brightness(0.5);\r
    transition: all var(--animation-duration-2x) ease-in-out;\r
}\r
\r
\r
#rm_group_members .group_member:not(.disabled) .right_menu_button[data-action="disable"]:hover {\r
    opacity: inherit;\r
    filter: drop-shadow(0px 0px 5px rgb(243, 166, 65));\r
}\r
\r
#rm_group_members .group_member.disabled .right_menu_button[data-action="enable"] {\r
    filter: drop-shadow(0px 0px 5px rgb(243, 166, 65));\r
}\r
\r
\r
#rm_group_members .right_menu_button[data-action="speak"]:hover {\r
    opacity: inherit;\r
    filter: drop-shadow(0px 0px 5px rgb(153, 255, 153));\r
}\r
\r
\r
#rm_group_add_members .right_menu_button:not([data-action="add"], [data-action="view"]),\r
#rm_group_members .right_menu_button[data-action="add"],\r
#rm_group_members .group_member.disabled .right_menu_button[data-action="disable"],\r
#rm_group_members .group_member:not(.disabled) .right_menu_button[data-action="enable"] {\r
    display: none;\r
}\r
\r
.group_select {\r
    display: flex;\r
    flex-direction: row;\r
    padding: 5px;\r
    border-radius: 10px;\r
    cursor: pointer;\r
}\r
\r
.group_select:hover {\r
    background-color: var(--white30a);\r
}\r
\r
.group_select.avatar {\r
    padding: 0;\r
}\r
\r
.group_select.missing-avatar.inline_avatar {\r
    justify-content: center;\r
}\r
\r
.group_select .avatar {\r
    flex: 0;\r
}\r
\r
.group_select .group_icon {\r
    width: 20px;\r
    height: 20px;\r
    margin: 0 10px;\r
}\r
\r
.group_select .group_fav_icon {\r
    filter: drop-shadow(0px 0px 1px black);\r
    color: #c5b457;\r
    font-size: 12px;\r
    order: -1;\r
    margin-left: -18px;\r
    margin-top: 3px;\r
}\r
\r
.group_member .avatar {\r
    flex-shrink: 0;\r
    flex-basis: auto;\r
}\r
\r
/* css/group-avatars.css */\r
.avatar_collage {\r
    border-radius: 50%;\r
    position: relative;\r
    overflow: hidden;\r
}\r
\r
.avatar_collage img {\r
    position: absolute;\r
    overflow: hidden;\r
}\r
\r
.collage_2 .img_1 {\r
    left: 0;\r
    top: 0;\r
    max-width: 50%;\r
    max-height: 100%;\r
    width: 50%;\r
    height: 100%;\r
}\r
\r
.collage_2 .img_2 {\r
    left: 50%;\r
    top: 0;\r
    max-width: 50%;\r
    max-height: 100%;\r
    width: 50%;\r
    height: 100%;\r
}\r
\r
.collage_3 .img_1 {\r
    left: 0;\r
    top: 0;\r
    max-width: 50%;\r
    max-height: 50%;\r
    width: 50%;\r
    height: 50%;\r
}\r
\r
.collage_3 .img_2 {\r
    left: 50%;\r
    top: 0;\r
    max-width: 50%;\r
    max-height: 50%;\r
    width: 50%;\r
    height: 50%;\r
}\r
\r
.collage_3 .img_3 {\r
    left: 0;\r
    top: 50%;\r
    max-width: 100%;\r
    max-height: 50%;\r
    width: 100%;\r
    height: 50%;\r
}\r
\r
.collage_4 .img_1 {\r
    left: 0;\r
    top: 0;\r
    max-width: 50%;\r
    max-height: 50%;\r
    width: 50%;\r
    height: 50%;\r
}\r
\r
.collage_4 .img_2 {\r
    left: 50%;\r
    top: 0;\r
    max-width: 50%;\r
    max-height: 50%;\r
    width: 50%;\r
    height: 50%;\r
}\r
\r
.collage_4 .img_3 {\r
    left: 0;\r
    top: 50%;\r
    max-width: 50%;\r
    max-height: 50%;\r
    width: 50%;\r
    height: 50%;\r
}\r
\r
.collage_4 .img_4 {\r
    left: 50%;\r
    top: 50%;\r
    max-width: 50%;\r
    max-height: 50%;\r
    width: 50%;\r
    height: 50%;\r
}\r
\r
/* css/toggle-dependent.css */\r
:root {\r
    --big-avatar-height-factor: 1.8;\r
    --big-avatar-width-factor: 1.2;\r
    --big-avatar-border-factor: 5;\r
}\r
\r
body.tts .mes[is_system="true"] .mes_narrate {\r
    display: none;\r
}\r
\r
body.sd .sd_message_gen,\r
body.sd.illustration-enabled .sd_illustration_gen,\r
body.translate .mes_translate,\r
body.tts .mes_narrate {\r
    display: inline-block;\r
}\r
\r
body.sd.illustration-enabled .mes[is_user="true"] .sd_illustration_gen,\r
body.sd.illustration-enabled .mes[is_system="true"] .sd_illustration_gen {\r
    display: none;\r
}\r
\r
body:not(.tts) #ttsExtensionNarrateAll {\r
    display: none;\r
}\r
\r
body.no-hotswap .hotswap,\r
body.no-hotswap .hotswap~hr,\r
body.no-timer .mes_timer,\r
body.no-timestamps .timestamp,\r
body.no-tokenCount .tokenCounterDisplay,\r
body.no-mesIDDisplay .mesIDDisplay,\r
body.no-modelIcons .icon-svg,\r
body.hideChatAvatars .mesAvatarWrapper .avatar {\r
    display: none !important;\r
}\r
\r
body.no-hotswap #CharListButtonAndHotSwaps .flex-container {\r
    flex-wrap: nowrap;\r
    align-items: flex-end;\r
    flex-flow: row;\r
}\r
\r
body.hideChatAvatars .last_mes:not(.smallSysMes) {\r
    padding-bottom: 20px !important;\r
}\r
\r
body.hideChatAvatars.no-timer.no-tokenCount.no-mesIDDisplay .swipe_left {\r
    left: 0px;\r
}\r
\r
body.hideChatAvatars .swipe_left {\r
    left: 7px;\r
}\r
\r
body.square-avatars .avatar,\r
body.square-avatars .avatar img {\r
    border-radius: var(--avatar-base-border-radius) !important;\r
}\r
\r
body.rounded-avatars .avatar,\r
body.rounded-avatars .avatar img {\r
    border-radius: var(--avatar-base-border-radius-rounded) !important;\r
}\r
\r
\r
\r
body.charListGrid #rm_print_characters_block {\r
    display: flex;\r
    gap: 5px;\r
    flex-wrap: wrap;\r
    flex-direction: row;\r
    justify-content: space-around;\r
    align-content: flex-start;\r
}\r
\r
body.charListGrid #rm_print_characters_block .bogus_folder_select,\r
body.charListGrid #rm_print_characters_block .character_select,\r
body.charListGrid #rm_print_characters_block .group_select,\r
#user_avatar_block.gridView .avatar-container {\r
    width: 30%;\r
    align-items: flex-start;\r
    height: min-content;\r
    flex-direction: column;\r
    overflow: hidden;\r
    max-width: 100px;\r
}\r
\r
\r
body.charListGrid #rm_print_characters_block .character_name_block {\r
    gap: 0;\r
    margin-bottom: 0;\r
}\r
\r
body.charListGrid #rm_print_characters_block .bogus_folder_select .ch_name,\r
body.charListGrid #rm_print_characters_block .bogus_folder_select .bogus_folder_counter,\r
body.charListGrid #rm_print_characters_block .character_select .ch_name,\r
body.charListGrid #rm_print_characters_block .group_select .ch_name,\r
body.charListGrid #rm_print_characters_block .group_select .group_select_counter,\r
#user_avatar_block.gridView .avatar-container .ch_name,\r
#user_avatar_block.gridView .avatar-container .bogus_folder_counter,\r
#user_avatar_block.gridView .avatar-container .group_select_counter,\r
#user_avatar_block.gridView .avatar-container .ch_additional_info {\r
    width: 100%;\r
    max-width: 100px;\r
    text-align: center;\r
    font-size: calc(var(--mainFontSize) * .8);\r
}\r
\r
body.charListGrid #rm_print_characters_block .bogus_folder_select .character_name_block,\r
body.charListGrid #rm_print_characters_block .character_select .character_name_block,\r
body.charListGrid #rm_print_characters_block .group_select .group_name_block,\r
#user_avatar_block.gridView .avatar-container .character_name_block {\r
    width: 100%;\r
    flex-direction: column;\r
}\r
\r
body.charListGrid #rm_print_characters_block .bogus_folder_select .character_select_container,\r
body.charListGrid #rm_print_characters_block .character_select .character_select_container,\r
body.charListGrid #rm_print_characters_block .group_select .group_select_container,\r
#user_avatar_block.gridView .avatar-container .character_select_container,\r
#user_avatar_block.gridView .avatar-container .group_select_container {\r
    width: 100%;\r
    justify-content: center;\r
    max-width: 100px;\r
}\r
\r
body.charListGrid #rm_print_characters_block .group_select {\r
    width: 30%;\r
    height: min-content;\r
    align-items: center !important;\r
    flex-direction: column;\r
    overflow: hidden;\r
    max-width: 100px;\r
}\r
\r
body.charListGrid #rm_print_characters_block .group_select .group_name_block {\r
    width: 100%;\r
}\r
\r
body.charListGrid #rm_print_characters_block .ch_description,\r
body.charListGrid #rm_print_characters_block .tags_inline,\r
body.charListGrid #rm_print_characters_block .group_select_block_list,\r
body.charListGrid #rm_print_characters_block .ch_avatar_url,\r
body.charListGrid #rm_print_characters_block .character_version,\r
body.charListGrid #rm_print_characters_block .character_name_block_sub_line,\r
#user_avatar_block.gridView .avatar-container .ch_description,\r
body.charListGrid #rm_print_characters_block .bogus_folder_select_back .bogus_folder_back_placeholder {\r
    display: none;\r
}\r
\r
body.charListGrid #rm_print_characters_block .bogus_folder_select_back .avatar {\r
    display: flex !important;\r
}\r
\r
\r
\r
\r
body.charListGrid #rm_print_characters_block .ch_additional_info {\r
    display: none;\r
}\r
\r
\r
\r
body.big-avatars .character_select .avatar,\r
body.big-avatars .group_select .avatar,\r
body.big-avatars .bogus_folder_select .avatar {\r
    flex: unset;\r
}\r
\r
body.big-avatars .avatar {\r
    width: calc(var(--avatar-base-width) * var(--big-avatar-width-factor));\r
    height: calc(var(--avatar-base-height) * var(--big-avatar-height-factor));\r
\r
    border-style: none;\r
    display: flex;\r
    justify-content: center;\r
    flex-direction: column;\r
    align-items: center;\r
\r
    overflow: visible;\r
    border-radius: calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor));\r
}\r
\r
body.big-avatars #user_avatar_block .avatar,\r
body.big-avatars #user_avatar_block .avatar_upload {\r
    width: calc(var(--avatar-base-width) * var(--big-avatar-width-factor));\r
    height: calc(var(--avatar-base-height) * var(--big-avatar-height-factor));\r
    border-radius: calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor));\r
}\r
\r
body.big-avatars #user_avatar_block .avatar img {\r
    width: calc(var(--avatar-base-width) * var(--big-avatar-width-factor));\r
    height: calc(var(--avatar-base-height) * var(--big-avatar-height-factor));\r
}\r
\r
body.big-avatars .avatar img {\r
    width: calc(var(--avatar-base-width) * var(--big-avatar-width-factor));\r
    height: calc(var(--avatar-base-height) * var(--big-avatar-height-factor));\r
    object-fit: cover;\r
    object-position: center;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor));\r
}\r
\r
body.big-avatars .bogus_folder_select_back .bogus_folder_back_placeholder {\r
    width: calc(var(--avatar-base-width) * var(--big-avatar-width-factor));\r
}\r
\r
body:not(.big-avatars) .avatar_collage {\r
    min-width: var(--avatar-base-width);\r
    aspect-ratio: 1 / 1;\r
}\r
\r
body:not(.big-avatars) .avatar_collage img {\r
    border-radius: 0% !important;\r
}\r
\r
body.big-avatars .avatar_collage {\r
    min-width: calc(var(--avatar-base-width) * var(--big-avatar-width-factor));\r
    max-width: calc(var(--avatar-base-width) * var(--big-avatar-width-factor));\r
    aspect-ratio: 2 / 3;\r
}\r
\r
body.big-avatars .ch_description,\r
body.big-avatars .avatar-container .ch_description {\r
    display: -webkit-box;\r
    -webkit-line-clamp: 3;\r
    -webkit-box-orient: vertical;\r
    white-space: pre-line;\r
    text-overflow: unset;\r
}\r
\r
body.big-avatars .avatars_inline_small .avatar,\r
body.big-avatars .avatars_inline_small .avatar img {\r
    width: calc(var(--avatar-base-width) * var(--big-avatar-width-factor) * var(--inline-avatar-small-factor));\r
    height: calc(var(--avatar-base-height) * var(--big-avatar-height-factor) * var(--inline-avatar-small-factor));\r
}\r
\r
body.big-avatars .avatars_inline {\r
    max-height: calc(var(--avatar-base-height) * var(--big-avatar-height-factor) + 2 * var(--avatar-base-border-radius));\r
}\r
\r
body.big-avatars .avatars_inline.avatars_multiline {\r
    max-height: fit-content;\r
}\r
\r
body.big-avatars .avatars_inline.avatars_inline_small {\r
    height: calc(var(--avatar-base-height) * var(--big-avatar-height-factor) * var(--inline-avatar-small-factor) + 2 * var(--avatar-base-border-radius));\r
}\r
\r
body.big-avatars .avatars_inline.avatars_inline_small.avatars_multiline {\r
    height: inherit;\r
}\r
\r
body:not(.big-avatars) .avatars_inline_small .avatar_collage {\r
    min-width: calc(var(--avatar-base-width) * var(--inline-avatar-small-factor));\r
}\r
\r
body.big-avatars .avatars_inline_small .avatar_collage {\r
    min-width: calc(var(--avatar-base-width) * var(--big-avatar-width-factor) * var(--inline-avatar-small-factor));\r
    max-width: calc(var(--avatar-base-width) * var(--big-avatar-width-factor) * var(--inline-avatar-small-factor));\r
}\r
\r
\r
\r
body.big-avatars .collage_2 .img_1 {\r
    border-radius: calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) 0 0 calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) !important;\r
}\r
\r
body.big-avatars .collage_2 .img_2 {\r
    border-radius: 0 calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) 0 !important;\r
}\r
\r
body.big-avatars .collage_3 .img_1 {\r
    border-radius: calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) 0 0 0 !important;\r
}\r
\r
body.big-avatars .collage_3 .img_2 {\r
    border-radius: 0 calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) 0 0 !important;\r
}\r
\r
body.big-avatars .collage_3 .img_3 {\r
    border-radius: 0 0 calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) !important;\r
}\r
\r
body.big-avatars .collage_4 .img_1 {\r
    border-radius: calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) 0 0 0 !important;\r
}\r
\r
body.big-avatars .collage_4 .img_2 {\r
    border-radius: 0 calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) 0 0 !important;\r
}\r
\r
body.big-avatars .collage_4 .img_3 {\r
    border-radius: 0 0 0 calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) !important;\r
}\r
\r
body.big-avatars .collage_4 .img_4 {\r
    border-radius: 0 0 calc(var(--avatar-base-border-radius) * var(--big-avatar-border-factor)) 0 !important;\r
}\r
\r
\r
\r
\r
\r
body.bubblechat .mes {\r
    padding: 10px;\r
    border-radius: 10px;\r
    background-color: var(--SmartThemeBotMesBlurTintColor);\r
    margin-bottom: 5px;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
}\r
\r
body.bubblechat .mes[is_user="true"] {\r
    background-color: var(--SmartThemeUserMesBlurTintColor);\r
}\r
\r
\r
\r
\r
body.documentstyle #chat .mes:not(.last_mes) {\r
    padding: 5px 10px 0px 10px;\r
}\r
\r
body.documentstyle .last_mes {\r
    padding-top: 0;\r
}\r
\r
body.documentstyle #chat .mes .mes_text {\r
    padding: 0;\r
}\r
\r
body.documentstyle #chat .mes .mes_block {\r
    margin-right: 30px;\r
}\r
\r
body.documentstyle #chat .mes .mes_text {\r
    margin-left: 20px;\r
}\r
\r
body.documentstyle #chat .last_mes .mes_text {\r
    margin-left: 20px;\r
    min-height: 70px;\r
}\r
\r
body.documentstyle #chat.delete_mode .last_mes .mes_text {\r
    margin-left: 0px;\r
}\r
\r
body.documentstyle #chat .last_mes .swipe_left {\r
    left: 5px;\r
}\r
\r
body.documentstyle #chat .mes .mesAvatarWrapper,\r
body.documentstyle #chat .mes .mes_block .ch_name .name_text,\r
body.documentstyle #chat .mes .mes_block .ch_name .timestamp,\r
body.documentstyle #chat .mes .mes_block .ch_name .timestamp-icon,\r
body.documentstyle .mes:not(.last_mes) .ch_name .mes_buttons {\r
    display: none !important;\r
}\r
\r
body.documentstyle #chat .mes_block .ch_name {\r
    min-height: unset;\r
}\r
\r
\r
\r
body.no-blur * {\r
    backdrop-filter: unset !important;\r
}\r
\r
\r
\r
body.no-blur #bg1,\r
body.no-blur #bg_custom {\r
    filter: unset;\r
\r
}\r
\r
body.no-blur #top-bar,\r
body.no-blur #send_form {\r
    background-color: var(--SmartThemeBlurTintColor);\r
}\r
\r
\r
\r
body.waifuMode #top-bar {\r
    border-radius: 0 0 20px 20px;\r
    border: 1px solid var(--SmartThemeBorderColor);\r
}\r
\r
body.waifuMode #sheld {\r
    height: 40vh;\r
    height: 40dvh;\r
    top: calc(100% - 40vh);\r
    bottom: 0;\r
}\r
\r
body.waifuMode #chat {\r
    border-top: 1px solid var(--SmartThemeBorderColor);\r
    border-radius: 20px 20px 0 0;\r
}\r
\r
body.waifuMode #expression-wrapper {\r
    justify-content: center;\r
}\r
\r
body.waifuMode .expression-holder {\r
    max-height: 90vh;\r
    max-width: 90vw;\r
    height: 90vh;\r
    width: fit-content;\r
    bottom: 0;\r
    filter: drop-shadow(2px 2px 2px #51515199);\r
    z-index: 2;\r
    margin: 0 auto;\r
    left: 0;\r
    right: 0;\r
}\r
\r
body.waifuMode .zoomed_avatar {\r
    min-width: 100px;\r
    min-height: 100px;\r
    max-height: 90vh;\r
    max-width: 90vh;\r
    width: calc((100vw - var(--sheldWidth)) /2);\r
    position: absolute;\r
    padding: 0;\r
    filter: drop-shadow(2px 2px 2px #51515199);\r
    z-index: 29;\r
    overflow: hidden;\r
    display: none;\r
    left: 0;\r
    right: 0;\r
    margin: 0 auto;\r
    top: 50px;\r
    aspect-ratio: 2 / 3;\r
    height: auto;\r
}\r
\r
\r
\r
body.movingUI .drag-grabber {\r
    display: inline;\r
}\r
\r
body.movingUI #sheld,\r
body.movingUI .drawer-content,\r
body.movingUI #expression-holder,\r
body.movingUI .zoomed_avatar,\r
body.movingUI .draggable,\r
body.movingUI #floatingPrompt {\r
    resize: both;\r
}\r
\r
#expression-image.default,\r
#expression-holder:has(.default) {\r
    height: 120px;\r
    margin-top: 0;\r
    top: 50px;\r
    justify-content: center;\r
}\r
\r
\r
\r
body.noShadows * {\r
    text-shadow: none !important;\r
}\r
\r
body.expandMessageActions .mes .mes_buttons .extraMesButtons {\r
    display: inherit !important;\r
}\r
\r
body.expandMessageActions .mes .mes_buttons .extraMesButtonsHint {\r
    display: none !important;\r
}\r
\r
#smooth_streaming_control:has(#smooth_streaming:not(:checked))~#smooth_streaming_speed_control,\r
#smooth_streaming_control:has(#smooth_streaming:not(:checked))~#smooth_streaming_no_think_control {\r
    display: none;\r
}\r
\r
.mdhotkey_icon {\r
    opacity: 0.6;\r
}\r
\r
label[for="trim_spaces"]:has(input:checked) i.warning {\r
    display: none;\r
}\r
\r
label[for="trim_spaces"]:not(:has(input:checked)) small {\r
    color: var(--warning);\r
    opacity: 1;\r
}\r
\r
#claude_function_prefill_warning {\r
    display: none;\r
    color: red;\r
    font-weight: bold;\r
}\r
\r
#openai_settings:has(#openai_function_calling:checked):has(#claude_assistant_prefill:not(:placeholder-shown)) #claude_function_prefill_warning {\r
    display: flex;\r
    align-items: center;\r
    gap: 5px;\r
    margin: 10px 0;\r
}\r
\r
#kimi_partial_config {\r
    display: none;\r
}\r
\r
#openai_settings:has(#kimi_partial_mode:checked) #kimi_partial_config {\r
    display: block;\r
    flex-basis: 100%;\r
}\r
\r
#kimi_partial_warning {\r
    display: none;\r
    color: red;\r
    font-weight: bold;\r
}\r
\r
#openai_settings:has(#kimi_partial_mode:checked):has(#openai_function_calling:checked) #kimi_partial_warning {\r
    display: flex;\r
    align-items: center;\r
    gap: 5px;\r
    margin: 10px 0;\r
}\r
\r
#connection_profile_function_calling_plain_text_error_retry_block,\r
#connection_profile_function_calling_plain_text_retry_attempts_block {\r
    display: none;\r
}\r
\r
#rm_api_block:has(#connection_profile_function_calling_plain_text:checked) #connection_profile_function_calling_plain_text_error_retry_block {\r
    display: block;\r
}\r
\r
#rm_api_block:has(#connection_profile_function_calling_plain_text:checked):has(#connection_profile_function_calling_plain_text_error_retry:checked) #connection_profile_function_calling_plain_text_retry_attempts_block {\r
    display: flex;\r
}\r
\r
#mistralai_other_models:empty {\r
    display: none;\r
}\r
\r
#banned_tokens_block_ooba:not(:has(#send_banned_tokens_textgenerationwebui:checked)) #banned_tokens_controls_ooba {\r
    filter: brightness(0.5);\r
}\r
\r
#openai_settings input[type="checkbox"]:not(:checked)~[data-cc-toggle],\r
#openai_settings input[type="checkbox"]:not(:checked)~*:has([data-cc-toggle]),\r
#openai_settings [data-cc-toggle="false"]>.icon-supported,\r
#openai_settings [data-cc-toggle="true"]>.icon-unsupported {\r
    display: none;\r
}\r
\r
#openai_settings [data-cc-toggle="true"]>.icon-supported {\r
    color: var(--active);\r
}\r
\r
#openai_settings [data-cc-toggle="false"]>.icon-unsupported {\r
    color: var(--golden);\r
}\r
\r
#advanced-formatting-cc-notice {\r
    display: none;\r
    gap: 5px;\r
    align-items: baseline;\r
    margin: 5px 0;\r
    padding: 5px 10px;\r
}\r
\r
#top-settings-holder:has(#main_api option[value="openai"]:checked) #advanced-formatting-cc-notice {\r
    display: flex;\r
}\r
\r
#top-settings-holder:has(#main_api option[value="openai"]:checked) #AdvancedFormatting [data-cc-null] {\r
    opacity: 0.5;\r
    filter: grayscale(0.5);\r
    cursor: not-allowed;\r
}\r
\r
#request_images_block:has(#openai_request_images:not(:checked)) #request_images_settings {\r
    display: none;\r
}\r
\r
#openai_settings:has(#openai_function_calling:not(:checked)) #tool_call_recurse_limit_block {\r
    display: none;\r
}\r
\r
#adaptive_p_block[data-all-samplers-hidden="true"] {\r
    display: none;\r
}\r
\r
#openrouter_provider_warning_text,\r
#openrouter_provider_warning_chat {\r
    color: var(--warning);\r
    margin-left: 5px;\r
}\r
\r
\r
:where(#send_form[data-composer-draft-layout="flex"])[data-composer-draft-wrap] > #nonQRFormItems {\r
    flex-wrap: wrap;\r
    row-gap: 4px;\r
}\r
\r
:where(#send_form[data-composer-draft-layout="flex"])[data-composer-draft-wrap] #send_textarea {\r
    order: 0;\r
    flex: 1 0 100%;\r
    min-width: 0;\r
    min-height: calc(1.4em + 14px);\r
    padding: 10px 10px 4px;\r
    resize: none;\r
}\r
\r
:where(#send_form[data-composer-draft-layout="flex"])[data-composer-draft-wrap] :is(#leftSendForm, #rightSendForm) {\r
    width: unset;\r
    flex-wrap: nowrap;\r
    align-items: center;\r
}\r
\r
:where(#send_form[data-composer-draft-layout="flex"])[data-composer-draft-wrap] #rightSendForm {\r
    margin-left: auto;\r
}\r
\r
#send_form[data-composer-draft-animating] {\r
    overflow: hidden;\r
}\r
\r
#send_form[data-composer-draft-animating] > #nonQRFormItems {\r
    align-items: flex-end;\r
    align-content: flex-end;\r
}\r
\r
#send_form[data-composer-draft-animating] #send_textarea {\r
    overflow-y: hidden;\r
    resize: none;\r
}\r
\r
#send_form[data-composer-draft-animating] :is(#leftSendForm, #rightSendForm) {\r
    position: relative;\r
    z-index: 1;\r
}\r
\r
/* css/mobile-styles.css */\r
@media screen and (max-width: 1000px) {\r
\r
    #UI-Theme-Block,\r
    #UI-Customization,\r
    #power-user-options-block,\r
    #ContextSettings,\r
    #InstructSettingsColumn,\r
    #InstructSequencesColumn {\r
        flex-basis: 100%;\r
    }\r
\r
    #rm_button_panel_pin_div,\r
    #lm_button_panel_pin_div {\r
        display: none;\r
    }\r
\r
    #rm_button_characters {\r
        font-size: var(--topBarIconSize);\r
    }\r
\r
    #CharListButtonAndHotSwaps {\r
        align-items: center;\r
    }\r
\r
    #send_form.compact #leftSendForm,\r
    #send_form.compact #rightSendForm {\r
        flex-wrap: nowrap;\r
        width: unset;\r
    }\r
\r
    #sheldWidthToggleBlock {\r
        display: none;\r
    }\r
\r
    #bg_menu_content,\r
    #bg_custom_content {\r
        grid-template-columns: repeat(var(--bg-thumb-columns, 3), 1fr);\r
    }\r
\r
    .bg_folder_grid {\r
        grid-template-columns: repeat(var(--bg-thumb-columns, 3), 1fr);\r
    }\r
\r
    .bg_folder_tile .bg_folder_tile_menu {\r
        opacity: 0;\r
        visibility: hidden;\r
        transform: scale(0.9);\r
    }\r
\r
    .bg_folder_tile:hover .bg_folder_tile_menu,\r
    .bg_folder_tile:focus-within .bg_folder_tile_menu {\r
        display: none;\r
    }\r
\r
    .bg_folder_tile.mobile-menu-open .bg_folder_tile_menu {\r
        display: flex;\r
        opacity: 1;\r
        visibility: visible;\r
        transform: scale(1);\r
        z-index: 4;\r
    }\r
\r
    .bg_folder_tile.mobile-menu-open .mobile-only-menu-toggle {\r
        opacity: 0;\r
        pointer-events: none;\r
    }\r
\r
    .bg_folder_tile .mobile-only-menu-toggle {\r
        display: flex;\r
        align-items: center;\r
        justify-content: center;\r
        position: absolute;\r
        top: 5px;\r
        right: 5px;\r
        width: 30px;\r
        height: 30px;\r
        background-color: rgba(0, 0, 0, 0.4);\r
        color: white;\r
        border-radius: 6px;\r
        z-index: 3;\r
        cursor: pointer;\r
        backdrop-filter: blur(2px);\r
    }\r
\r
    .bg_folder_tile .jg-button {\r
        width: 30px;\r
        height: 30px;\r
    }\r
\r
    .bg_list {\r
        width: unset;\r
    }\r
\r
    .bg_button {\r
        font-size: 15px;\r
    }\r
\r
    #Backgrounds .bg_example .BGSampleTitle {\r
        opacity: 1;\r
        bottom: 0px;\r
    }\r
\r
    .bg_example:hover .jg-menu,\r
    .bg_example:focus-within .jg-menu {\r
        display: none;\r
    }\r
\r
    .bg_example.mobile-menu-open .jg-menu {\r
        display: flex;\r
        opacity: 1;\r
        visibility: visible;\r
        transform: scale(1);\r
        z-index: 4;\r
    }\r
\r
    .bg_example.mobile-menu-open .mobile-only-menu-toggle {\r
        opacity: 0;\r
        pointer-events: none;\r
    }\r
\r
    .bg_example .mobile-only-menu-toggle {\r
        display: flex;\r
        align-items: center;\r
        justify-content: center;\r
        position: absolute;\r
        top: 5px;\r
        right: 5px;\r
        width: 30px;\r
        height: 30px;\r
        background-color: rgba(0, 0, 0, 0.4);\r
        color: white;\r
        border-radius: 6px;\r
        z-index: 3;\r
        cursor: pointer;\r
        backdrop-filter: blur(2px);\r
    }\r
\r
    .bg_example .jg-button {\r
        width: 30px;\r
        height: 30px;\r
    }\r
\r
    #background_fitting {\r
        max-width: 6em;\r
    }\r
\r
    #Backgrounds.drawer-content.openDrawer.bg-drawer-layout {\r
        width: 100dvw;\r
        max-width: 100dvw;\r
    }\r
\r
    #bg_tabs .bg_tabs_list .bg_tab_button {\r
        min-width: 6em;\r
    }\r
\r
    #add_background_button_top>span,\r
    #auto_background>span,\r
    #bg_add_folder_button>span,\r
    #bg_selection_mode_button>span:not(#bg_group_select_count),\r
    #bg_group_add_to_folder_button>span,\r
    #bg_folder_remove_selected_button>span {\r
        display: none;\r
    }\r
\r
    #bg_group_select_count:not(:empty) {\r
        display: inline !important;\r
    }\r
\r
    .bg_folder_breadcrumb {\r
        gap: 5px;\r
    }\r
\r
    .bg_folder_breadcrumb .expander {\r
        min-width: 0;\r
    }\r
\r
    #bg_current_folder_name {\r
        min-width: 0;\r
        flex: 1 1 auto;\r
    }\r
\r
    #extensions_settings,\r
    #extensions_settings2 {\r
        width: 100% !important;\r
        min-width: 100% !important;\r
    }\r
\r
    body:not(.waifuMode) .zoomed_avatar {\r
        min-width: 100px;\r
        min-height: 100px;\r
        position: absolute;\r
        padding: 0;\r
        filter: drop-shadow(2px 2px 2px #51515199);\r
        z-index: 30;\r
        overflow: hidden;\r
        right: 0;\r
        width: fit-content;\r
        max-height: calc(60vh - 60px);\r
        max-height: calc(60dvh - 60px);\r
        max-width: 90vw;\r
        max-width: 90dvw;\r
        left: 50%;\r
        top: 50%;\r
        transform: translateX(-50%) translateY(-50%);\r
        align-items: center;\r
        justify-content: center;\r
        height: fit-content;\r
        width: 100%;\r
    }\r
\r
    .zoomed_avatar .dragClose {\r
        display: unset;\r
    }\r
\r
\r
    #persona-management-block,\r
    #character_popup .flex-container {\r
        flex-direction: column;\r
    }\r
\r
    #user-settings-block [name="UserSettingsRowTwo"] {\r
        flex-direction: column;\r
        align-items: stretch;\r
    }\r
\r
    #account_controls {\r
        width: 100%;\r
        display: flex;\r
        flex-wrap: wrap;\r
        gap: 5px;\r
    }\r
\r
    #settingsSearch {\r
        width: 100%;\r
        min-width: 0;\r
        flex: 1 1 100%;\r
    }\r
\r
    #WIMultiSelector {\r
        align-self: normal;\r
    }\r
\r
    .WIEntryContentAndMemo {\r
        flex-flow: column;\r
    }\r
\r
    .WIEntryContentAndMemo .world_entry_thin_controls {\r
        width: 100%;\r
    }\r
\r
    .world_entry_form_control.world_entry_form_horizontal {\r
\r
        align-items: flex-start;\r
        row-gap: 0.5rem;\r
    }\r
\r
    .world_entry_form_control.world_entry_form_horizontal .world_popup_expander {\r
        display: none;\r
    }\r
\r
    .world_entry .inline-drawer-toggle {\r
        align-self: center;\r
        padding-bottom: 0;\r
    }\r
\r
    #worldInfoScanningCheckboxes {\r
        flex-flow: row;\r
        flex-wrap: wrap;\r
    }\r
\r
\r
    #completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt .prompt_manager_prompt_controls > span.prompt-manager-detach-action,\r
    #completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt .prompt_manager_prompt_controls > span.prompt-manager-edit-action,\r
    #completion_prompt_manager #completion_prompt_manager_list li.completion_prompt_manager_prompt .prompt_manager_prompt_controls > span.prompt-manager-plugin-extra-action {\r
        margin-right: 0.6em;\r
    }\r
\r
    body {\r
        touch-action: none;\r
        overflow: hidden;\r
        position: fixed;\r
    }\r
\r
    .world_entry_form_control {\r
\r
    }\r
\r
    .drawer-content {\r
        min-width: unset;\r
        width: 100dvw;\r
        max-height: calc(100vh - 45px);\r
        max-height: calc(100dvh - 45px);\r
        position: fixed;\r
        left: 0;\r
        top: 5px;\r
        border: 1px solid var(--SmartThemeBorderColor);\r
    }\r
\r
    .drawer-content .floating_panel_maximize,\r
    .drawer-content .inline-drawer-maximize {\r
        display: none;\r
    }\r
\r
    #select_chat_popup {\r
        align-items: start;\r
        height: min-content;\r
        align-content: start;\r
        max-width: unset;\r
    }\r
\r
    #wiActivationSettings,\r
    #wiTopBlock {\r
        flex-direction: column;\r
    }\r
\r
    #top-settings-holder,\r
    #top-bar {\r
        position: fixed;\r
        width: 100vw;\r
        width: 100dvw;\r
    }\r
\r
    body,\r
    #bg1,\r
    #bg_custom {\r
        background-attachment: scroll !important;\r
    }\r
\r
    #bg1,\r
    #bg_custom {\r
        height: 100vh !important;\r
        height: 100dvh !important;\r
        width: 100vw !important;\r
        width: 100dvw !important;\r
        background-position: center;\r
        transition: none !important;\r
    }\r
\r
\r
    #sheld,\r
    #character_popup,\r
    .drawer-content {\r
        width: 100dvw !important;\r
        margin: 0 auto;\r
        max-width: 100dvw;\r
        left: 0 !important;\r
        resize: none !important;\r
        top: var(--topBarBlockSize);\r
    }\r
\r
    .wi-settings {\r
        flex-direction: column;\r
        gap: 5px !important;\r
    }\r
\r
    #WIEntryHeaderTitlesPC {\r
        display: none;\r
    }\r
\r
    .WIEntryHeaderTitleMobile {\r
        display: block !important;\r
    }\r
\r
    #character_popup,\r
    #world_popup {\r
        overflow-y: auto;\r
    }\r
\r
    #character_popup,\r
    #send_form {\r
        border: 1px solid var(--SmartThemeBorderColor);\r
        backdrop-filter: var(--SmartThemeBackdropFilter2x);\r
        max-width: 100dvw;\r
    }\r
\r
    #chat {\r
        border-left: 1px solid var(--SmartThemeBorderColor);\r
        border-right: 1px solid var(--SmartThemeBorderColor);\r
        border-bottom: 1px solid var(--SmartThemeBorderColor);\r
        align-items: start;\r
        align-content: start;\r
        overflow-y: auto;\r
        overflow-x: hidden\r
    }\r
\r
    .mes_buttons {\r
        font-size: calc(var(--mainFontSize)*1.2);\r
    }\r
\r
    .drag-grabber,\r
    .pull-tab {\r
        display: none !important;\r
\r
    }\r
\r
    #groupCurrentMemberPopoutButton {\r
        display: none;\r
    }\r
\r
    #right-nav-panel,\r
    #left-nav-panel,\r
    #floatingPrompt,\r
    #cfgConfig,\r
    #logprobsViewer,\r
    #movingDivs>div {\r
\r
        height: calc(100vh - 45px);\r
        height: calc(100dvh - 45px);\r
        min-width: 100dvw !important;\r
        width: 100dvw !important;\r
        max-width: 100dvw !important;\r
        overflow-y: hidden;\r
        border-left: 1px solid var(--SmartThemeBorderColor);\r
        border-right: 1px solid var(--SmartThemeBorderColor);\r
        border-bottom: 1px solid var(--SmartThemeBorderColor);\r
        border-radius: 0 0 20px 20px;\r
        top: var(--topBarBlockSize) !important;\r
        left: 0 !important;\r
        backdrop-filter: var(--SmartThemeBackdropFilter2x);\r
\r
        @starting-style {\r
            height: 0;\r
        }\r
    }\r
\r
    #left-nav-panel:not(.openDrawer),\r
    #right-nav-panel:not(.openDrawer) {\r
        height: 0;\r
    }\r
\r
\r
\r
    #floatingPrompt,\r
    #cfgConfig,\r
    #logprobsViewer,\r
    #movingDivs>div {\r
        height: min-content;\r
    }\r
\r
    #right-nav-panel h4 {\r
        margin: 5px auto;\r
    }\r
\r
    #result_info {\r
        font-size: calc(var(--mainFontSize) - .1rem);\r
    }\r
\r
\r
\r
    #character_popup {\r
        width: 100%;\r
        border-radius: 0 0 20px 20px;\r
        margin-top: 0px;\r
        height: calc(100% - var(--topBarBlockSize));\r
    }\r
\r
    .drawer25pWidth {\r
        flex-basis: max(calc(100% / 4 - 10px), 190px);\r
    }\r
\r
    .drawer33pWidth {\r
        flex-basis: max(calc(100% / 3 - 10px), 190px);\r
    }\r
\r
    .expression-holder {\r
        display: none;\r
    }\r
\r
    body.waifuMode #sheld {\r
        height: 40vh;\r
        height: 40dvh;\r
        top: 60vh;\r
        top: 60dvh;\r
        bottom: 0 !important;\r
    }\r
\r
    body:not(.waifuMode) #expression-wrapper {\r
        visibility: hidden;\r
    }\r
\r
    #visual-novel-wrapper {\r
        position: unset !important;\r
    }\r
\r
    body.waifuMode .expression-holder {\r
\r
\r
        max-width: 100vw;\r
        height: 100vh;\r
        width: max-content;\r
        margin: 0 auto;\r
        position: absolute;\r
        left: 0;\r
        right: 0;\r
        filter: drop-shadow(2px 2px 2px #51515199);\r
        z-index: 1 !important;\r
    }\r
\r
    body.waifuMode img.expression {\r
        object-fit: cover;\r
    }\r
\r
    body.waifuMode .zoomed_avatar_container {\r
        height: 100%;\r
    }\r
\r
    body.waifuMode .zoomed_avatar {\r
        width: fit-content;\r
        max-height: calc(60vh - 60px);\r
        max-height: calc(60dvh - 60px);\r
        max-width: 90vw;\r
        max-width: 90dvw;\r
    }\r
\r
    .scrollableInner {\r
        overflow-y: auto;\r
        overflow-x: hidden;\r
        max-height: calc(100vh - 90px);\r
        max-height: calc(100dvh - 90px);\r
    }\r
\r
    .horde_multiple_hint {\r
        display: none;\r
    }\r
\r
\r
\r
\r
    .popup {\r
        width: calc(100dvw - 16px);\r
        max-width: calc(100dvw - 16px);\r
        padding: 4px 10px;\r
    }\r
\r
\r
 .popup .popup-content {\r
 min-height: 80px;\r
 overflow-y: auto;\r
 }\r
\r
\r
    .popup textarea.popup-input {\r
        max-height: 25dvh;\r
        flex-shrink: 1;\r
    }\r
\r
\r
    .popup .popup-controls {\r
        gap: 10px;\r
        margin-top: 8px;\r
    }\r
\r
\r
    .popup.large_dialogue_popup {\r
        height: calc(100dvh - 16px) !important;\r
        max-width: calc(100dvw - 16px) !important;\r
    }\r
\r
\r
    .popup.wide_dialogue_popup,\r
    .popup.wider_dialogue_popup {\r
        min-width: unset;\r
        width: calc(100dvw - 16px);\r
        max-width: calc(100dvw - 16px);\r
    }\r
\r
    select[multiple] {\r
        max-height: 50px;\r
        overflow-y: auto;\r
    }\r
}\r
\r
\r
@media screen and (max-width: 1000px) and (orientation: landscape) {\r
    body.waifuMode img.expression {\r
        object-fit: contain;\r
    }\r
\r
    .tag.excluded:after {\r
        top: unset;\r
        bottom: unset;\r
    }\r
\r
    body:not(.waifuMode) .zoomed_avatar {\r
        max-height: calc(60vh - 60px);\r
        max-height: calc(60dvh - 60px);\r
        max-width: 90vw;\r
        max-width: 90dvw;\r
        left: 50%;\r
        top: 50%;\r
        transform: translateX(-50%) translateY(-50%);\r
        align-items: center;\r
        justify-content: center;\r
        height: fit-content;\r
        width: 100%;\r
    }\r
}\r
\r
\r
@media screen and (max-width: 450px) {\r
\r
    body:not(.waifuMode) .zoomed_avatar {\r
        min-width: 100px;\r
        min-height: 100px;\r
        max-height: 50vh;\r
        max-width: 90vw;\r
        position: absolute;\r
        padding: 0;\r
        filter: drop-shadow(2px 2px 2px #51515199);\r
        z-index: 30;\r
        overflow: hidden;\r
        display: none;\r
        right: 0;\r
        left: 50%;\r
        top: 50%;\r
        transform: translateX(-50%) translateY(-50%);\r
        align-items: center;\r
        justify-content: center;\r
        height: fit-content;\r
        width: 100%;\r
    }\r
\r
    .drawer25pWidth {\r
        flex-basis: max(calc(100% / 2 - 10px), 180px);\r
    }\r
\r
    .drawer33pWidth {\r
        flex-basis: max(calc(100% / 2 - 10px), 180px);\r
    }\r
\r
    .tag.excluded:after {\r
        top: unset;\r
        bottom: unset;\r
    }\r
\r
    body.luker-immersive-mode:not(.luker-immersive-keep-top-bar) #sheld {\r
        top: 0 !important;\r
        height: var(--doc-height) !important;\r
        max-height: var(--doc-height) !important;\r
    }\r
\r
    body.luker-immersive-mode.luker-immersive-keep-top-bar #sheld {\r
        height: calc(var(--doc-height) - var(--topBarBlockSize)) !important;\r
        max-height: calc(var(--doc-height) - var(--topBarBlockSize)) !important;\r
    }\r
\r
    body.luker-immersive-mode #chat {\r
        max-height: calc(var(--doc-height) - var(--bottomFormBlockSize)) !important;\r
    }\r
\r
\r
    #leftSendForm,\r
    #rightSendForm {\r
        width: 1.15em;\r
        flex-wrap: wrap;\r
        height: unset;\r
    }\r
}\r
\r
\r
@supports (-webkit-touch-callout: none) {\r
    body {\r
        margin: 0 auto;\r
    }\r
\r
    #top-bar {\r
        width: 100vw;\r
    }\r
\r
    #sheld {\r
        margin: unset;\r
        padding: unset;\r
        width: unset;\r
        height: unset;\r
        min-width: unset;\r
        max-width: unset;\r
        min-height: unset;\r
        max-height: unset;\r
        width: 100vw;\r
        width: 100dvw;\r
        height: calc(100vh - 36px);\r
        height: calc(100dvh - 36px);\r
        padding-right: max(env(safe-area-inset-right), 0px);\r
        padding-left: max(env(safe-area-inset-left), 0px);\r
        padding-bottom: 0;\r
    }\r
\r
    body.PWA #sheld {\r
        padding-right: max(env(safe-area-inset-right), 2px);\r
        padding-left: max(env(safe-area-inset-left), 2px);\r
        padding-bottom: max(env(safe-area-inset-bottom), 15px);\r
\r
    }\r
\r
    #character_popup,\r
    #world_popup,\r
    #left-nav-panel,\r
    #right-nav-panel,\r
    .drawer-content {\r
        width: unset;\r
        height: unset;\r
        min-width: unset;\r
        max-width: unset;\r
        min-height: unset;\r
        max-height: unset;\r
        backdrop-filter: var(--SmartThemeBackdropFilter2x);\r
        left: 0;\r
        right: 0;\r
        top: 0;\r
        margin: 0 auto;\r
        height: calc(100vh - 70px);\r
        height: calc(100dvh - 70px);\r
        width: calc(100dvw - 5px);\r
        max-height: calc(100vh - 70px);\r
        max-height: calc(100dvh - 70px);\r
        max-width: calc(100dvw - 5px);\r
\r
    }\r
\r
    #character_popup,\r
    #world_popup,\r
    .drawer-content {\r
        margin-top: 36px;\r
    }\r
\r
    .scrollableInner {\r
        overflow-y: auto;\r
        overflow-x: hidden;\r
    }\r
\r
    #horde_model {\r
        height: unset;\r
    }\r
\r
\r
    html.luker-ios-app #sheld {\r
        height: calc(var(--doc-height) - var(--topBarBlockSize));\r
        max-height: calc(var(--doc-height) - var(--topBarBlockSize));\r
    }\r
\r
    html.luker-ios-app #send_form {\r
        border-bottom: none;\r
        border-bottom-left-radius: 0;\r
        border-bottom-right-radius: 0;\r
    }\r
}\r
\r
\r
@media screen and (max-width: 1000px) {\r
    #WorldInfo #world_popup_entries_list > .world_entry {\r
        min-width: 0;\r
        max-width: 100%;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-card-entry {\r
        box-sizing: border-box;\r
        width: 100%;\r
        min-width: 0;\r
        max-width: 100%;\r
        padding: 2px 8px;\r
        position: static;\r
    }\r
\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry:not(.bulk-selected) .wi-card-entry:hover {\r
        border-color: var(--SmartThemeBorderColor);\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry:not(.bulk-selected) .wi-card-entry:focus-within {\r
        border-color: color-mix(in srgb, var(--SmartThemeQuoteColor) 55%, var(--SmartThemeBorderColor));\r
        box-shadow: 0 0 0 1px color-mix(in srgb, var(--SmartThemeQuoteColor) 12%, transparent);\r
    }\r
\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-header {\r
        display: grid;\r
        grid-template-columns: minmax(0, 1fr);\r
        gap: 6px;\r
        align-items: center;\r
        padding: 0;\r
        position: relative;\r
        background: transparent;\r
        cursor: default;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-header:hover {\r
        background: transparent !important;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-drag-handle {\r
        display: none;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-header-main {\r
        grid-column: 1;\r
        grid-row: 1;\r
        display: grid;\r
        grid-template-columns: 24px 24px minmax(0, 1fr) 24px;\r
        gap: 4px;\r
        width: 100%;\r
        min-width: 0;\r
        overflow: visible;\r
    }\r
\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-header-fields {\r
        display: contents;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-toggle,\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-enabled-toggle,\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-bulk-select,\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-header > .menu_button {\r
        box-sizing: border-box;\r
        display: inline-flex;\r
        align-items: center;\r
        justify-content: center;\r
        width: 40px;\r
        min-width: 40px;\r
        height: 40px;\r
        min-height: 40px;\r
        margin: 0;\r
        padding: 0;\r
        border-radius: 7px;\r
        cursor: pointer;\r
        flex: 0 0 40px;\r
    }\r
\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-toggle,\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-enabled-toggle,\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-bulk-select {\r
        width: 24px;\r
        min-width: 24px;\r
        height: 24px;\r
        min-height: 24px;\r
        flex-basis: 24px;\r
        justify-self: center;\r
        border-radius: 6px;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-toggle,\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-enabled-toggle {\r
        border: 1px solid transparent;\r
        background: transparent;\r
        transition:\r
            background-color var(--animation-duration-2x),\r
            border-color var(--animation-duration-2x),\r
            opacity var(--animation-duration-2x);\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-toggle {\r
        grid-column: 1;\r
        grid-row: 1;\r
        align-self: center;\r
        padding-bottom: 0;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-enabled-toggle {\r
        grid-column: 2;\r
        grid-row: 1;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-title-row {\r
        grid-column: 3;\r
        grid-row: 1;\r
        display: grid;\r
        grid-template-columns: minmax(0, 1fr);\r
        gap: 4px;\r
        align-items: center;\r
        min-width: 0;\r
        width: 100%;\r
        flex: none;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-title-row > .flex-container,\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-title-row textarea[name="comment"] {\r
        min-width: 0;\r
        width: 100%;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-title-row select[name="entryStateSelector"] {\r
        display: none !important;\r
        box-sizing: border-box;\r
        width: 36px !important;\r
        min-width: 0 !important;\r
        max-width: 36px !important;\r
        height: max(1.5em, calc(var(--mainFontSize) + 12px));\r
        padding: 1px 12px 1px 3px;\r
        background-position: right 4px center;\r
        background-size: 7px 5px;\r
        flex: none;\r
    }\r
\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-bulk-select {\r
        grid-column: 4;\r
        grid-row: 1;\r
        align-self: center;\r
        z-index: 1;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-injection-grid,\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-header > :is(.move_entry_button, .duplicate_entry_button, .delete_entry_button, .trace_activation_button) {\r
        display: none;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-header:has(> .wi-entry-header-main > .wi-entry-toggle.up) {\r
        grid-template-columns: repeat(4, minmax(0, 1fr));\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-header:has(> .wi-entry-header-main > .wi-entry-toggle.up) > .wi-entry-header-main {\r
        grid-column: 1 / -1;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-header:has(> .wi-entry-header-main > .wi-entry-toggle.up) .wi-entry-title-row {\r
        grid-template-columns: minmax(0, 1fr) 36px;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-header:has(> .wi-entry-header-main > .wi-entry-toggle.up) .wi-entry-title-row select[name="entryStateSelector"] {\r
        display: block !important;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-header:has(> .wi-entry-header-main > .wi-entry-toggle.up) .wi-entry-injection-grid {\r
        grid-column: 1 / -1;\r
        grid-row: 2;\r
        display: grid;\r
        grid-template-columns: repeat(2, minmax(0, 1fr));\r
        gap: 6px;\r
        align-items: stretch;\r
        width: 100%;\r
        min-width: 0;\r
        padding-top: 6px;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-injection-grid > .world_entry_form_control {\r
        min-width: 0;\r
        width: auto;\r
        align-items: stretch;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-injection-grid .WIEntryHeaderTitleMobile {\r
        display: block;\r
        min-width: 0;\r
        overflow-wrap: anywhere;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-injection-grid :is(select, input.wideMax100px) {\r
        box-sizing: border-box;\r
        width: 100% !important;\r
        min-width: 0 !important;\r
        max-width: 100% !important;\r
        flex: none;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-header:has(> .wi-entry-header-main > .wi-entry-toggle.up) > :is(.move_entry_button, .duplicate_entry_button, .delete_entry_button, .trace_activation_button) {\r
        grid-row: 2;\r
        display: inline-flex;\r
        align-self: center;\r
        justify-self: center;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-header:has(> .wi-entry-header-main > .wi-entry-toggle.up) > .move_entry_button {\r
        grid-column: 1;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-header:has(> .wi-entry-header-main > .wi-entry-toggle.up) > .duplicate_entry_button {\r
        grid-column: 2;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-header:has(> .wi-entry-header-main > .wi-entry-toggle.up) > .delete_entry_button {\r
        grid-column: 3;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-header:has(> .wi-entry-header-main > .wi-entry-toggle.up) > .trace_activation_button {\r
        grid-column: 4;\r
    }\r
\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-header:hover .wi-entry-toggle:not(:hover) {\r
        opacity: 0.6;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-toggle:active,\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-enabled-toggle:active,\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-header > .menu_button:active {\r
        background: color-mix(in srgb, var(--SmartThemeBodyColor) 12%, transparent);\r
        border-color: color-mix(in srgb, var(--SmartThemeBodyColor) 24%, var(--SmartThemeBorderColor));\r
    }\r
\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .inline-drawer-outlet {\r
        box-sizing: border-box;\r
        width: 100%;\r
        min-width: 0;\r
        max-width: 100%;\r
        padding-top: 8px;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-edit {\r
        display: grid;\r
        gap: 12px;\r
        box-sizing: border-box;\r
        width: 100%;\r
        min-width: 0;\r
        max-width: 100%;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-main-grid,\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-keywords-grid,\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-overrides-grid,\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-timing-grid,\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-filter-grid {\r
        box-sizing: border-box;\r
        width: 100%;\r
        min-width: 0;\r
        max-width: 100%;\r
        margin: 0;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-main-grid {\r
        display: grid;\r
        gap: 10px;\r
        align-items: stretch;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-advanced-settings {\r
        display: block;\r
        box-sizing: border-box;\r
        width: 100%;\r
        min-width: 0;\r
        max-width: 100%;\r
        border-top: 0;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-advanced-settings > .wi-entry-advanced-toggle {\r
        display: flex;\r
        align-items: center;\r
        justify-content: space-between;\r
        min-height: 40px;\r
        padding: 6px 8px;\r
        cursor: pointer;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-advanced-settings > .wi-entry-advanced-toggle strong {\r
        color: var(--SmartThemeBodyColor);\r
        font-size: 1em;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-advanced-settings > .wi-entry-advanced-content {\r
        display: none;\r
        box-sizing: border-box;\r
        gap: 0;\r
        width: 100%;\r
        min-width: 0;\r
        max-width: 100%;\r
        padding-bottom: 4px;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-section-title {\r
        width: 100%;\r
        min-width: 0;\r
        margin-top: 8px;\r
        padding: 4px 2px 2px;\r
        color: var(--SmartThemeBodyColor);\r
        font-size: 0.82em;\r
        font-weight: 600;\r
        letter-spacing: 0.03em;\r
        border-bottom: 1px solid color-mix(in srgb, var(--SmartThemeBorderColor) 35%, transparent);\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry :is(.wi-entry-basic-title, .wi-entry-strategy-title) {\r
        display: none;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-advanced-content > .wi-entry-section-title:first-child {\r
        margin-top: 0;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-advanced-content > :is(.wi-entry-overrides-grid, .wi-entry-timing-grid, .wi-entry-filter-grid, .wi-entry-bottom-controls) {\r
        border-top: 0;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-advanced-content > .wi-entry-overrides-grid {\r
        padding-top: 4px;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-keywords-grid {\r
        display: grid;\r
        grid-template-columns: minmax(92px, 0.65fr) minmax(0, 1.35fr);\r
        grid-template-areas:\r
            "primary primary"\r
            "logic secondary";\r
        gap: 8px;\r
        align-items: end;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-keywords-grid > .keyprimary {\r
        grid-area: primary;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-keywords-grid > .wi-entry-logic-control {\r
        grid-area: logic;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-keywords-grid > .keysecondary {\r
        grid-area: secondary;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-overrides-grid {\r
        display: grid;\r
        grid-template-columns: repeat(2, minmax(0, 1fr));\r
        grid-auto-flow: row dense;\r
        gap: 8px;\r
        align-items: end;\r
        padding-top: 10px;\r
        border-top: 1px solid color-mix(in srgb, var(--SmartThemeBorderColor) 70%, transparent);\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-overrides-grid > .world_entry_form_control:has(> :is(input, select)[name="outletName"]),\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-overrides-grid > .world_entry_form_control:has(> :is(input, select)[name="automationId"]) {\r
        grid-column: 1 / -1;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-edit :is(.world_entry_form_control, .range-block-range, .select2-container) {\r
        min-width: 0;\r
        max-width: 100%;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-edit :is(input.text_pole, textarea.text_pole, select.text_pole, select.keyselect),\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-filter-grid select {\r
        box-sizing: border-box;\r
        width: 100%;\r
        min-width: 0;\r
        max-width: 100%;\r
    }\r
\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-filter-grid .select2-selection--multiple {\r
        box-sizing: border-box;\r
        display: flex;\r
        flex-wrap: wrap;\r
        align-items: flex-start;\r
        min-height: 42px;\r
        height: auto;\r
        padding: 3px 4px;\r
        overflow: visible;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-filter-grid .select2-selection--multiple .select2-selection__rendered {\r
        display: flex;\r
        flex: 1 1 100%;\r
        flex-wrap: wrap;\r
        align-items: center;\r
        gap: 3px;\r
        width: 100%;\r
        min-width: 0;\r
        margin: 0;\r
        padding: 0;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-filter-grid .select2-search--inline {\r
        flex: 1 1 100%;\r
        min-width: 0;\r
        width: 100%;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-filter-grid .select2-search--inline textarea.select2-search__field {\r
        box-sizing: border-box;\r
        display: block;\r
        width: 100% !important;\r
        min-width: 0 !important;\r
        max-width: 100%;\r
        min-height: 36px;\r
        height: 36px;\r
        margin: 0 !important;\r
        padding: 6px 7px;\r
        line-height: 1.25;\r
        overflow: hidden;\r
        overflow-wrap: anywhere;\r
        resize: none;\r
    }\r
\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-filter-grid select[multiple]:not(.select2-hidden-accessible) {\r
        box-sizing: border-box;\r
        height: 6.5rem;\r
        min-height: 0;\r
        max-height: 6.5rem;\r
        overflow-y: auto;\r
        padding: 2px 0;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-filter-grid:has(select[multiple]:not(.select2-hidden-accessible)) {\r
        grid-template-columns: minmax(0, 1fr);\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-filter-grid select[multiple]:not(.select2-hidden-accessible) option {\r
        padding: 0.3rem 0.5rem;\r
        line-height: 1.3;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-edit :is(select.widthNatural, select.widthFitContent) {\r
        width: 100% !important;\r
        min-width: 0 !important;\r
        max-width: 100% !important;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-edit .select2-container {\r
        width: 100% !important;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-content-block {\r
        display: block;\r
        box-sizing: border-box;\r
        width: 100%;\r
        min-width: 0;\r
        max-width: 100%;\r
        padding: 10px 0 4px 9px;\r
        border-left: 2px solid color-mix(in srgb, var(--SmartThemeQuoteColor) 65%, var(--SmartThemeBorderColor));\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-content-heading {\r
        display: grid;\r
        grid-template-columns: minmax(0, 1fr) auto;\r
        gap: 6px 8px;\r
        align-items: center;\r
        width: 100%;\r
        min-width: 0;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-header:hover {\r
        background: transparent;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-content-title {\r
        min-width: 0;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-content-meta {\r
        white-space: nowrap;\r
        text-align: end;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-recursion-grid {\r
        grid-column: 1 / -1;\r
        display: grid;\r
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));\r
        gap: 6px 8px;\r
        align-items: start;\r
        width: 100%;\r
        min-width: 0;\r
        padding-top: 4px;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-recursion-grid > .flex-container {\r
        min-width: 0;\r
        gap: 4px;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-recursion-grid label.checkbox {\r
        align-items: flex-start;\r
        min-width: 0;\r
        margin: 0;\r
        line-height: 1.25;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-recursion-grid label.checkbox > input {\r
        flex: 0 0 auto;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-recursion-grid label.checkbox > span {\r
        min-width: 0;\r
        overflow-wrap: anywhere;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-content-block textarea[name="content"] {\r
        box-sizing: border-box;\r
        width: 100%;\r
        min-width: 0;\r
        max-width: 100%;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .commentContainer:empty {\r
        display: none;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-timing-grid,\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-filter-grid,\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-bottom-controls,\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-extra-sources {\r
        padding-top: 10px;\r
        border-top: 1px solid color-mix(in srgb, var(--SmartThemeBorderColor) 70%, transparent);\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-timing-grid {\r
        display: grid;\r
        grid-template-columns: repeat(2, minmax(0, 1fr));\r
        gap: 8px;\r
        align-items: end;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-timing-grid > :first-child {\r
        grid-column: 1 / -1;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-timing-grid > *,\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-filter-grid > * {\r
        min-width: 0;\r
        width: auto;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-filter-grid {\r
        display: grid;\r
        grid-template-columns: minmax(0, 1fr);\r
        gap: 10px;\r
        align-items: start;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-bottom-controls {\r
        display: none;\r
        width: 100%;\r
        min-width: 0;\r
        padding: 0;\r
        border: 0;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-bottom-controls > .wi-enter-footer-text {\r
        display: grid;\r
        grid-template-columns: repeat(3, minmax(0, 1fr));\r
        gap: 6px;\r
        width: 100%;\r
        min-width: 0;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-bottom-controls label.checkbox {\r
        min-width: 0;\r
        margin: 0;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-extra-sources {\r
        box-sizing: border-box;\r
        min-width: 0;\r
        padding-top: 0;\r
        border-top: 0;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-advanced-settings + .wi-entry-extra-sources {\r
        margin-top: -8px;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-extra-sources > .inline-drawer-header {\r
        min-height: 40px;\r
        padding-inline: 8px;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-extra-sources > .inline-drawer-content {\r
        gap: 8px;\r
        min-width: 0;\r
    }\r
}\r
\r
@media screen and (min-width: 400px) and (max-width: 1000px) {\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-overrides-grid {\r
        grid-template-columns: repeat(3, minmax(0, 1fr));\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-overrides-grid > .world_entry_form_control:has(> :is(input, select)[name="outletName"]),\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-overrides-grid > .world_entry_form_control:has(> :is(input, select)[name="automationId"]) {\r
        grid-column: span 2;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-timing-grid {\r
        grid-template-columns: repeat(3, minmax(0, 1fr));\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-timing-grid > :first-child {\r
        grid-column: span 2;\r
    }\r
}\r
\r
@media screen and (min-width: 430px) and (max-width: 1000px) {\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-header:has(> .wi-entry-header-main > .wi-entry-toggle.up) .wi-entry-injection-grid {\r
        grid-template-columns: minmax(0, 1.6fr) repeat(3, minmax(0, 1fr));\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-filter-grid {\r
        grid-template-columns: repeat(2, minmax(0, 1fr));\r
    }\r
}\r
\r
@media screen and (min-width: 480px) and (max-width: 1000px) {\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-keywords-grid {\r
        grid-template-columns: minmax(0, 1fr) minmax(7rem, 0.45fr) minmax(0, 1fr);\r
        grid-template-areas: "primary logic secondary";\r
    }\r
}\r
\r
@media screen and (min-width: 600px) and (max-width: 1000px) {\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-header:has(> .wi-entry-header-main > .wi-entry-toggle.up) .wi-entry-injection-grid {\r
        grid-template-columns: minmax(12rem, 18rem) repeat(3, minmax(5rem, 7rem));\r
        justify-content: start;\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-overrides-grid {\r
        grid-template-columns: repeat(4, minmax(0, 1fr));\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-timing-grid {\r
        grid-template-columns: minmax(0, 2fr) repeat(4, minmax(0, 1fr));\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-timing-grid > :first-child {\r
        grid-column: auto;\r
    }\r
}\r
\r
@media screen and (min-width: 760px) and (max-width: 1000px) {\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-overrides-grid {\r
        grid-template-columns: repeat(6, minmax(0, 1fr));\r
    }\r
}\r
\r
@media screen and (max-width: 429.98px) {\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-header:has(> .wi-entry-header-main > .wi-entry-toggle.up) .wi-entry-injection-grid {\r
        grid-template-columns: repeat(3, minmax(0, 1fr));\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-injection-grid > [name="PositionBlock"] {\r
        grid-column: 1 / -1;\r
    }\r
}\r
\r
@media screen and (max-width: 359.98px) {\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-extra-sources > .inline-drawer-content {\r
        flex-direction: column;\r
    }\r
}\r
\r
@media screen and (max-width: 1000px) and (hover: hover) and (pointer: fine) {\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-toggle:hover,\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-enabled-toggle:hover,\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-bulk-select:not(:has(input:checked)):hover {\r
        opacity: 1;\r
        background: color-mix(in srgb, var(--SmartThemeBodyColor) 8%, transparent);\r
        border-color: color-mix(in srgb, var(--SmartThemeBodyColor) 20%, var(--SmartThemeBorderColor));\r
    }\r
\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-header:hover .wi-entry-toggle:hover {\r
        opacity: 1;\r
    }\r
}\r
\r
\r
@media screen and (max-width: 1000px) and (hover: none) {\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-toggle:hover:not(:active),\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-enabled-toggle:hover:not(:active),\r
    #WorldInfo #world_popup_entries_list > .world_entry .wi-entry-bulk-select:not(:has(input:checked)):hover:not(:active) {\r
        background: transparent !important;\r
        border-color: transparent !important;\r
    }\r
}\r
\r
/* css/luker-tabs.css */\r
.luker-tabs { display: flex; flex-direction: column; gap: 8px; }\r
.luker-tabs-bar {\r
    display: flex; flex-direction: row; gap: 4px;\r
    border-bottom: 1px solid var(--SmartThemeBorderColor, rgba(255,255,255,0.15));\r
    padding-bottom: 0;\r
    overflow-x: auto;\r
    overflow-y: hidden;\r
    scroll-snap-type: x proximity;\r
    scrollbar-width: thin;\r
}\r
.luker-tabs-tab {\r
    background: transparent;\r
    border: 0;\r
    color: var(--SmartThemeBodyColor, currentColor);\r
    padding: 6px 12px;\r
    cursor: pointer;\r
    border-bottom: 2px solid transparent;\r
    margin-bottom: -1px;\r
    white-space: nowrap;\r
    scroll-snap-align: start;\r
    font-size: 0.95em;\r
    opacity: 0.75;\r
    transition: opacity 0.15s, border-color 0.15s;\r
}\r
.luker-tabs-tab:hover { opacity: 1; }\r
.luker-tabs-tab.active {\r
    opacity: 1;\r
    border-bottom-color: var(--SmartThemeQuoteColor, #6ea3ff);\r
    font-weight: 600;\r
}\r
.luker-tabs-panes { display: block; }\r
.luker-tabs-pane { display: block; }\r
.luker-tabs-pane[hidden] { display: none !important; }\r
\r
@media (max-width: 720px) {\r
    .luker-tabs-bar {\r
        -webkit-mask-image: linear-gradient(to right, black calc(100% - 24px), transparent 100%);\r
                mask-image: linear-gradient(to right, black calc(100% - 24px), transparent 100%);\r
    }\r
}\r
\r
/* css/luker-manage-bound-presets.css */\r
#luker_manage_bound_presets_dialog {\r
    display: flex;\r
    flex-direction: column;\r
    gap: 0.75em;\r
\r
    width: min(42em, 100%);\r
    max-width: 100%;\r
}\r
\r
#luker_manage_bound_presets_dialog .luker-mbp-heading {\r
    margin: 0 0 0.25em 0;\r
    font-size: 1.1em;\r
}\r
\r
#luker_manage_bound_presets_dialog .luker-mbp-rows {\r
    display: flex;\r
    flex-direction: column;\r
    gap: 0.4em;\r
    max-height: 60vh;\r
    overflow-y: auto;\r
}\r
\r
#luker_manage_bound_presets_dialog .luker-mbp-row {\r
    display: flex;\r
    align-items: center;\r
    gap: 0.75em;\r
    padding: 0.5em 0.75em;\r
    border: 1px solid color-mix(in oklab, var(--SmartThemeBodyColor) 15%, transparent);\r
    border-radius: 6px;\r
    background: color-mix(in oklab, var(--SmartThemeBodyColor) 3%, transparent);\r
}\r
\r
#luker_manage_bound_presets_dialog .luker-mbp-name {\r
    flex: 1 1 auto;\r
    min-width: 0;\r
    font-weight: 600;\r
    overflow: hidden;\r
    text-overflow: ellipsis;\r
    white-space: nowrap;\r
}\r
\r
#luker_manage_bound_presets_dialog .luker-mbp-actions {\r
    display: flex;\r
    align-items: center;\r
    gap: 0.4em;\r
    flex: 0 0 auto;\r
    flex-wrap: wrap;\r
    justify-content: flex-end;\r
}\r
\r
#luker_manage_bound_presets_dialog .luker-mbp-default-badge {\r
    display: inline-flex;\r
    align-items: center;\r
    padding: 0.15em 0.6em;\r
    border-radius: 4px;\r
    background: color-mix(in oklab, var(--SmartThemeQuoteColor, gold) 25%, transparent);\r
    color: var(--SmartThemeBodyColor);\r
    font-size: 0.85em;\r
    font-weight: 600;\r
}\r
\r
#luker_manage_bound_presets_dialog .luker-mbp-empty {\r
    padding: 1em;\r
    text-align: center;\r
    color: color-mix(in oklab, var(--SmartThemeBodyColor) 60%, transparent);\r
    font-style: italic;\r
}\r
\r
#luker_manage_bound_presets_dialog .luker-mbp-add {\r
    display: flex;\r
    align-items: center;\r
    gap: 0.5em;\r
    padding-top: 0.5em;\r
    border-top: 1px solid color-mix(in oklab, var(--SmartThemeBodyColor) 15%, transparent);\r
    flex-wrap: wrap;\r
}\r
\r
#luker_manage_bound_presets_dialog .luker-mbp-add-label {\r
    flex: 0 0 auto;\r
}\r
\r
#luker_manage_bound_presets_dialog .luker-mbp-add-select {\r
    flex: 1 1 15em;\r
    min-width: 0;\r
}\r
\r
\r
@media (max-width: 720px) {\r
    #luker_manage_bound_presets_dialog .luker-mbp-row {\r
        flex-direction: column;\r
        align-items: stretch;\r
    }\r
    #luker_manage_bound_presets_dialog .luker-mbp-actions {\r
        justify-content: flex-start;\r
    }\r
    #luker_manage_bound_presets_dialog .luker-mbp-add {\r
        flex-direction: column;\r
        align-items: stretch;\r
    }\r
    #luker_manage_bound_presets_dialog .luker-mbp-add-label,\r
    #luker_manage_bound_presets_dialog .luker-mbp-add-select,\r
    #luker_manage_bound_presets_dialog .luker-mbp-add-button {\r
        flex: 0 0 auto;\r
        width: 100%;\r
    }\r
}\r
\r
\r
\r
#luker_clear_bound_presets_dialog {\r
    display: flex;\r
    flex-direction: column;\r
    gap: 0.75em;\r
    width: min(48em, 100%);\r
    max-width: 100%;\r
}\r
\r
#luker_clear_bound_presets_dialog .luker-cbp-heading {\r
    margin: 0 0 0.25em 0;\r
    font-size: 1.1em;\r
}\r
\r
#luker_clear_bound_presets_dialog .luker-cbp-intro {\r
    margin: 0;\r
    color: color-mix(in oklab, var(--SmartThemeBodyColor) 75%, transparent);\r
}\r
\r
#luker_clear_bound_presets_dialog .luker-cbp-bulk {\r
    display: flex;\r
    gap: 0.5em;\r
    flex-wrap: wrap;\r
}\r
\r
#luker_clear_bound_presets_dialog .luker-cbp-rows {\r
    display: flex;\r
    flex-direction: column;\r
    gap: 0.5em;\r
    max-height: 60vh;\r
    overflow-y: auto;\r
}\r
\r
#luker_clear_bound_presets_dialog .luker-cbp-row {\r
    display: flex;\r
    align-items: center;\r
    gap: 0.75em;\r
    padding: 0.5em 0.75em;\r
    border: 1px solid color-mix(in oklab, var(--SmartThemeBodyColor) 15%, transparent);\r
    border-radius: 6px;\r
    background: color-mix(in oklab, var(--SmartThemeBodyColor) 3%, transparent);\r
}\r
\r
#luker_clear_bound_presets_dialog .luker-cbp-slot {\r
    flex: 0 0 auto;\r
    display: flex;\r
    align-items: center;\r
    gap: 0.5em;\r
    min-width: 8em;\r
    max-width: 14em;\r
}\r
\r
#luker_clear_bound_presets_dialog .luker-cbp-slot-name {\r
    font-weight: 600;\r
    overflow: hidden;\r
    text-overflow: ellipsis;\r
    white-space: nowrap;\r
    min-width: 0;\r
}\r
\r
#luker_clear_bound_presets_dialog .luker-cbp-default-badge {\r
    display: inline-flex;\r
    align-items: center;\r
    padding: 0.15em 0.5em;\r
    border-radius: 4px;\r
    background: color-mix(in oklab, var(--SmartThemeQuoteColor, gold) 25%, transparent);\r
    color: var(--SmartThemeBodyColor);\r
    font-size: 0.8em;\r
    font-weight: 600;\r
    flex: 0 0 auto;\r
}\r
\r
#luker_clear_bound_presets_dialog .luker-cbp-choice {\r
    flex: 1 1 auto;\r
    display: flex;\r
    align-items: center;\r
    gap: 0.5em;\r
    flex-wrap: wrap;\r
    justify-content: flex-end;\r
}\r
\r
#luker_clear_bound_presets_dialog .luker-cbp-choice-label {\r
    display: inline-flex;\r
    align-items: center;\r
    gap: 0.3em;\r
    white-space: nowrap;\r
    cursor: pointer;\r
}\r
\r
#luker_clear_bound_presets_dialog .luker-cbp-global-name {\r
    flex: 1 1 10em;\r
    min-width: 6em;\r
}\r
\r
#luker_clear_bound_presets_dialog .luker-cbp-global-name[disabled] {\r
    opacity: 0.5;\r
    pointer-events: none;\r
}\r
\r
@media (max-width: 720px) {\r
    #luker_clear_bound_presets_dialog .luker-cbp-row {\r
        flex-direction: column;\r
        align-items: stretch;\r
    }\r
    #luker_clear_bound_presets_dialog .luker-cbp-slot {\r
        max-width: none;\r
    }\r
    #luker_clear_bound_presets_dialog .luker-cbp-choice {\r
        justify-content: flex-start;\r
    }\r
    #luker_clear_bound_presets_dialog .luker-cbp-global-name {\r
        flex: 0 0 auto;\r
        width: 100%;\r
    }\r
}\r
\r
/* scripts/lens-shared/grouped-preset-select.css */\r
.luker-gpselect {\r
    position: relative;\r
    display: inline-flex;\r
    align-items: stretch;\r
    width: 100%;\r
    min-width: 0;\r
    max-width: 100%;\r
    box-sizing: border-box;\r
}\r
\r
.luker-gpselect.flex1 {\r
    flex: 1 1 auto;\r
    min-width: 0;\r
}\r
\r
#luker_manage_bound_presets_dialog .luker-gpselect:has(> .luker-mbp-add-select) {\r
    flex: 1 1 15em;\r
    min-width: 0;\r
}\r
\r
@media (max-width: 720px) {\r
    #luker_manage_bound_presets_dialog .luker-gpselect:has(> .luker-mbp-add-select) {\r
        flex: 0 0 auto;\r
        width: 100%;\r
    }\r
}\r
\r
.luker-gpselect-native {\r
    position: absolute !important;\r
    inset: 0 !important;\r
    width: 1px !important;\r
    height: 1px !important;\r
    min-width: 0 !important;\r
    min-height: 0 !important;\r
    margin: 0 !important;\r
    padding: 0 !important;\r
    border: 0 !important;\r
    opacity: 0 !important;\r
    pointer-events: none !important;\r
    overflow: hidden !important;\r
    clip-path: inset(50%) !important;\r
}\r
\r
\r
.luker-gpselect-trigger {\r
    display: inline-flex;\r
    align-items: center;\r
    justify-content: space-between;\r
    gap: 6px;\r
    width: 100%;\r
    min-width: 0;\r
    min-height: 30px;\r
    padding: 4px 8px;\r
    margin: 0;\r
    box-sizing: border-box;\r
    border: 1px solid var(--SmartThemeBorderColor, rgba(255, 255, 255, 0.25));\r
    border-radius: 5px;\r
    background-color: var(--black30a, rgba(0, 0, 0, 0.3));\r
    color: var(--SmartThemeBodyColor, inherit);\r
    font: inherit;\r
    font-size: inherit;\r
    line-height: 1.3;\r
    text-align: left;\r
    cursor: pointer;\r
    transition: border-color 140ms ease, background-color 140ms ease;\r
}\r
\r
.luker-gpselect-trigger:hover:not(:disabled) {\r
    border-color: var(--SmartThemeQuoteColor, var(--SmartThemeBorderColor));\r
}\r
\r
.luker-gpselect-trigger:focus-visible,\r
.luker-gpselect.is-open .luker-gpselect-trigger {\r
    outline: none;\r
    border-color: var(--SmartThemeQuoteColor, #3fd0b4);\r
}\r
\r
.luker-gpselect-trigger:disabled {\r
    opacity: 0.55;\r
    cursor: not-allowed;\r
}\r
\r
.luker-gpselect-trigger__label {\r
    flex: 1 1 auto;\r
    min-width: 0;\r
    overflow: hidden;\r
    text-overflow: ellipsis;\r
    white-space: nowrap;\r
}\r
\r
.luker-gpselect-trigger__caret {\r
    flex: none;\r
    display: inline-flex;\r
    align-items: center;\r
    opacity: 0.7;\r
    transition: transform 140ms ease;\r
}\r
\r
.luker-gpselect.is-open .luker-gpselect-trigger__caret {\r
    transform: rotate(180deg);\r
}\r
\r
\r
.luker-gpselect:has(> .luker-gpselect-native.luker-bsum-field-dormant) .luker-gpselect-trigger {\r
    opacity: 0.6;\r
    transition: opacity var(--lw-dur, 160ms) var(--lw-ease, ease);\r
}\r
\r
.luker-gpselect:has(> .luker-gpselect-native.luker-bsum-field-linked) .luker-gpselect-trigger {\r
    outline: 1.5px solid var(--lw-accent, var(--SmartThemeQuoteColor, #3fd0b4));\r
    outline-offset: 2px;\r
    border-radius: var(--lw-r-xs, 4px);\r
    background-color: var(--lw-accent-soft, rgba(63, 208, 180, 0.08));\r
}\r
\r
.luker-gpselect:has(> .luker-gpselect-native.luker-bsum-field-pulse) .luker-gpselect-trigger {\r
    animation: luker-bsum-pulse 1200ms var(--lw-ease, ease-out);\r
    border-radius: var(--lw-r-xs, 4px);\r
}\r
\r
\r
.luker-gpselect-panel {\r
    inset: auto;\r
    margin: 0;\r
    padding: 0;\r
    position: fixed;\r
    z-index: 2147483000;\r
    pointer-events: auto;\r
    display: flex;\r
    flex-direction: column;\r
    box-sizing: border-box;\r
    border: 1px solid var(--SmartThemeBorderColor, rgba(255, 255, 255, 0.25));\r
    border-radius: 6px;\r
    background-color: var(--SmartThemeBlurTintColor, #1c1d22);\r
    color: var(--SmartThemeBodyColor, #e8e8ec);\r
    box-shadow: 0 10px 28px rgba(0, 0, 0, 0.42);\r
    overflow: hidden;\r
    font-size: 13px;\r
}\r
\r
.luker-gpselect-search {\r
    flex: none;\r
    position: relative;\r
    display: flex;\r
    align-items: center;\r
    padding: 6px;\r
    border-bottom: 1px solid var(--SmartThemeBorderColor, rgba(255, 255, 255, 0.14));\r
}\r
\r
.luker-gpselect-search__input {\r
    width: 100%;\r
    min-width: 0;\r
    height: 30px;\r
    padding: 0 26px 0 8px;\r
    margin: 0;\r
    box-sizing: border-box;\r
    border: 1px solid var(--SmartThemeBorderColor, rgba(255, 255, 255, 0.2));\r
    border-radius: 4px;\r
    background-color: var(--black30a, rgba(0, 0, 0, 0.28));\r
    color: inherit;\r
    font: inherit;\r
    font-size: 12.5px;\r
    outline: none;\r
}\r
\r
.luker-gpselect-search__input:focus {\r
    border-color: var(--SmartThemeQuoteColor, #3fd0b4);\r
}\r
\r
.luker-gpselect-search__input::-webkit-search-cancel-button {\r
    -webkit-appearance: none;\r
    appearance: none;\r
}\r
\r
.luker-gpselect-search__clear {\r
    position: absolute;\r
    right: 10px;\r
    display: inline-flex;\r
    align-items: center;\r
    justify-content: center;\r
    width: 22px;\r
    height: 22px;\r
    padding: 0;\r
    margin: 0;\r
    border: 0;\r
    border-radius: 4px;\r
    background: transparent;\r
    color: inherit;\r
    opacity: 0.7;\r
    cursor: pointer;\r
}\r
\r
.luker-gpselect-search__clear[hidden] {\r
    display: none;\r
}\r
\r
.luker-gpselect-search__clear:hover {\r
    opacity: 1;\r
    background: rgba(255, 255, 255, 0.1);\r
}\r
\r
.luker-gpselect-list {\r
    flex: 1 1 auto;\r
    min-height: 0;\r
    overflow-y: auto;\r
    overscroll-behavior: contain;\r
    -webkit-overflow-scrolling: touch;\r
    padding: 4px 0;\r
}\r
\r
.luker-gpselect-divider {\r
    height: 1px;\r
    margin: 4px 8px;\r
    background: var(--SmartThemeBorderColor, rgba(255, 255, 255, 0.16));\r
    opacity: 0.65;\r
}\r
\r
.luker-gpselect-group,\r
.luker-gpselect-option {\r
    display: flex;\r
    align-items: center;\r
    gap: 6px;\r
    width: 100%;\r
    min-height: 30px;\r
    padding: 5px 10px;\r
    margin: 0;\r
    box-sizing: border-box;\r
    border: 0;\r
    background: transparent;\r
    color: inherit;\r
    font: inherit;\r
    text-align: left;\r
    cursor: pointer;\r
}\r
\r
.luker-gpselect-group {\r
    padding-inline-start: calc(10px + var(--gp-depth, 0) * 16px);\r
    font-weight: 600;\r
    opacity: 0.9;\r
}\r
\r
.luker-gpselect-group:hover,\r
.luker-gpselect-group[data-active="true"] {\r
    background-color: rgba(255, 255, 255, 0.08);\r
    opacity: 1;\r
}\r
\r
.luker-gpselect-group__chevron {\r
    flex: none;\r
    display: inline-flex;\r
    align-items: center;\r
    opacity: 0.72;\r
    transition: transform 140ms ease;\r
}\r
\r
.luker-gpselect-group.is-expanded .luker-gpselect-group__chevron {\r
    transform: rotate(90deg);\r
}\r
\r
.luker-gpselect-group__name {\r
    flex: 1 1 auto;\r
    min-width: 0;\r
    overflow: hidden;\r
    text-overflow: ellipsis;\r
    white-space: nowrap;\r
}\r
\r
.luker-gpselect-group__count {\r
    flex: none;\r
    font-size: 0.85em;\r
    font-weight: 400;\r
    opacity: 0.65;\r
}\r
\r
.luker-gpselect-option.is-grouped {\r
    padding-inline-start: calc(14px + var(--gp-depth, 0) * 16px);\r
}\r
\r
.luker-gpselect-option:hover:not(:disabled),\r
.luker-gpselect-option[data-active="true"] {\r
    background-color: rgba(255, 255, 255, 0.1);\r
}\r
\r
.luker-gpselect-option.is-selected {\r
    background-color: rgba(63, 208, 180, 0.14);\r
    font-weight: 500;\r
}\r
\r
.luker-gpselect-option.is-missing .luker-gpselect-option__label {\r
    font-style: italic;\r
    opacity: 0.85;\r
}\r
\r
.luker-gpselect-option:disabled {\r
    opacity: 0.5;\r
    cursor: not-allowed;\r
}\r
\r
.luker-gpselect-option__label {\r
    flex: 1 1 auto;\r
    min-width: 0;\r
    overflow: hidden;\r
    text-overflow: ellipsis;\r
    white-space: nowrap;\r
}\r
\r
.luker-gpselect-option__check {\r
    flex: none;\r
    display: inline-flex;\r
    align-items: center;\r
    color: var(--SmartThemeQuoteColor, #3fd0b4);\r
}\r
\r
.luker-gpselect-empty {\r
    padding: 12px 10px;\r
    text-align: center;\r
    font-size: 12.5px;\r
    opacity: 0.65;\r
}\r
\r
\r
:is(.lw-surface, .wbench, .mlens, .olens, .rpdock) .luker-gpselect-trigger {\r
    height: 30px;\r
    min-height: 30px;\r
    padding: 0 8px;\r
    border: 1px solid var(--lw-border-strong);\r
    border-radius: var(--lw-r-sm);\r
    background-color: var(--lw-surface);\r
    color: var(--lw-text);\r
    font-size: 12.5px;\r
}\r
\r
:is(.lw-surface, .wbench, .mlens, .olens, .rpdock) .luker-gpselect-trigger.is-follow {\r
    color: var(--lw-faint);\r
}\r
\r
:is(.lw-surface, .wbench, .mlens, .olens, .rpdock) .luker-gpselect-trigger:hover:not(:disabled) {\r
    border-color: var(--lw-accent);\r
}\r
\r
:is(.lw-surface, .wbench, .mlens, .olens, .rpdock) .luker-gpselect-trigger:focus-visible,\r
:is(.lw-surface, .wbench, .mlens, .olens, .rpdock) .luker-gpselect.is-open .luker-gpselect-trigger {\r
    border-color: var(--lw-accent);\r
    outline: none;\r
}\r
\r
:is(.lw-surface, .wbench, .mlens, .olens, .rpdock).is-compact .luker-gpselect-trigger {\r
    height: 38px;\r
    min-height: 38px;\r
    padding: 0 10px;\r
    font-size: 13px;\r
}\r
\r
:is(.lw-surface, .wbench, .mlens, .olens, .rpdock) .luker-gpselect-panel {\r
    border: 1px solid var(--lw-border-strong);\r
    border-radius: var(--lw-r, 8px);\r
    background-color: var(--lw-surface);\r
    color: var(--lw-text);\r
    box-shadow: var(--lw-shadow-pop, 0 12px 28px rgba(0, 0, 0, 0.35));\r
    font-size: 12.5px;\r
}\r
\r
:is(.lw-surface, .wbench, .mlens, .olens, .rpdock) .luker-gpselect-search {\r
    border-bottom-color: var(--lw-border);\r
}\r
\r
:is(.lw-surface, .wbench, .mlens, .olens, .rpdock) .luker-gpselect-search__input {\r
    border-color: var(--lw-border-strong);\r
    border-radius: var(--lw-r-sm);\r
    background-color: var(--lw-bg);\r
    color: var(--lw-text);\r
}\r
\r
:is(.lw-surface, .wbench, .mlens, .olens, .rpdock) .luker-gpselect-search__input:focus {\r
    border-color: var(--lw-accent);\r
}\r
\r
:is(.lw-surface, .wbench, .mlens, .olens, .rpdock) .luker-gpselect-divider {\r
    background-color: var(--lw-border);\r
    opacity: 1;\r
}\r
\r
:is(.lw-surface, .wbench, .mlens, .olens, .rpdock) .luker-gpselect-group {\r
    color: var(--lw-muted);\r
}\r
\r
:is(.lw-surface, .wbench, .mlens, .olens, .rpdock) .luker-gpselect-group:hover,\r
:is(.lw-surface, .wbench, .mlens, .olens, .rpdock) .luker-gpselect-group[data-active="true"],\r
:is(.lw-surface, .wbench, .mlens, .olens, .rpdock) .luker-gpselect-option:hover:not(:disabled),\r
:is(.lw-surface, .wbench, .mlens, .olens, .rpdock) .luker-gpselect-option[data-active="true"] {\r
    background-color: var(--lw-hover);\r
    color: var(--lw-text);\r
}\r
\r
:is(.lw-surface, .wbench, .mlens, .olens, .rpdock) .luker-gpselect-option.is-selected {\r
    background-color: var(--lw-accent-soft, rgba(63, 208, 180, 0.14));\r
}\r
\r
:is(.lw-surface, .wbench, .mlens, .olens, .rpdock) .luker-gpselect-option__check {\r
    color: var(--lw-accent);\r
}\r
\r
:is(.lw-surface, .wbench, .mlens, .olens, .rpdock) .luker-gpselect-group__count,\r
:is(.lw-surface, .wbench, .mlens, .olens, .rpdock) .luker-gpselect-empty {\r
    color: var(--lw-faint);\r
    opacity: 1;\r
}\r
\r
\r
@media (hover: none) and (pointer: coarse) {\r
    .luker-gpselect-group,\r
    .luker-gpselect-option {\r
        min-height: 38px;\r
        padding-top: 8px;\r
        padding-bottom: 8px;\r
    }\r
\r
    .luker-gpselect-search__input {\r
        height: 36px;\r
        font-size: 14px;\r
    }\r
}\r
\r
@media (prefers-reduced-motion: reduce) {\r
    .luker-gpselect-trigger,\r
    .luker-gpselect-trigger__caret,\r
    .luker-gpselect-group__chevron,\r
    .luker-gpselect:has(> .luker-gpselect-native.luker-bsum-field-dormant) .luker-gpselect-trigger {\r
        transition: none;\r
    }\r
\r
    .luker-gpselect:has(> .luker-gpselect-native.luker-bsum-field-pulse) .luker-gpselect-trigger {\r
        animation: none;\r
        outline: 2px solid var(--lw-accent, var(--SmartThemeQuoteColor, #3fd0b4));\r
        outline-offset: 2px;\r
    }\r
}\r
\r
@font-face{font-family:"StarPort Symbols";font-style:normal;font-weight:900;src:url(data:font/woff2;base64,d09GMgABAAAAACIEAAoAAAAATWQAACG5AwUFAAAAAAAAAAAAAAAAAAAAAAAAAAAABmAAhBzKgYwUATYCJAOCSMuBJgQgBYMcByAbs0xR1AfOy1wUZZq0hkzHYSqyvBOnHJxcTB/I8U8mHo/EI0syZByhsU9y/56m2nt/d//fv4QWegW2zNHGoIQ35CZFJenUKaucFFKnhFti9wh13HKOWAfEPmI5BZYSnrz+3mmfI9+z9UvTsyVdaZIszW73rFaeK+kdpwP0AfwsBX14BKY2VjoLPRpC8n+qli0h6k7kRt7lMiSeQyyq65zK1BQuGuDPxwAYDAKHVIxPS+/paSltuoghcX4YECdTwSlkri5lOoTUNDlVsXLl3q9339hF2bszhMo02ZltP9URoDtsP//v5/5gcxotV4t4hkhwRcLb+HzHmGZW439bu39rox+JZpjpQjjgOAifAIhEEG4HCQCPxfMB4Ch6wXOQgdtXCHAB5uehBXcMWxb2HgcpjL94A36n/3GAsQDHjAFC+9G24NMAEEERCLA7nrrYO0Mk8v+LN0ECEmyC8T/x3vDX0/96Vpd0OV21OyXubupu7x7X3d09sXtK9xwXOuiQK1zjHd33dJ/qfqn7je63u//u/ndlYKW4MrwyubJuZcvKaSuPr3x05Zcrv175/cqLK68eyR2ZOfLAkc8e+e8zwjPFZ3vP8fc913ru0uceeP7W5//0wv0v3tDvA+T9yNiVu1q3oh1z8d7uvu5Z2uLA1U+Lr3S/daWD/+u4//PCS7lLsx/Kvt+SLDB75j/NZfP35o/N75nfML9qfsXsmJ8xP2Z+2DxsPmU+Yd5j3mFea15gnm+eZ+4wt5tZ0zcNUzZeNZ43fjtb40HjLuMc42zjTGPe2GYMHen6x/W79QV9qz6i7lI3KyvKv5TfKR3+XX6J/FX2M0CYf1YIVr+Lh3EJYgCcQaIUvKS+HwcKHsMLg+lMOn6MDY+lUKbuW0whUBHAuWH02pJRUpYi2+JiGiVfBAgA/WWSYhumYAucAeCWWUyNb+dkdAUT4mFexQnFMlR/Q+sB2RkmGvPGBr7HaKWMqbifUhgbY481YZV5JMJ4MrrqdLp7jOk75i++eH7HIWOzV6Ahaj2+WjQMv8Jo6ewGmXFz/pxz5i3O+A5ZVeXsAtOxrete7x2erhNqmoSYJiXu8fFcnnLB4KuofkI3NKIj6kQ39AXOSzerIAL0OyTBDlRgDHbAeQDuXKF8VjlQkNj41kNaKZHkj6qkynQoZMOJmIz02DMS25abyDYAHeqjCEJ2XcQc606XUyUMVAAdJ9eWHtI1fRCeV5akPuQcBzGdn1BH5zrX9TSBu+/3BE0T68eIZn3HUgaQcpeaNTX50DLGi8i3K6ZJmrZct1xOqdefkZ7SZKZkGKgSbs+CEhwH++EQ3ASIBj/OVAhyqTnWX4OaQMLOIIQqSMoKiBCuoRNlkChCoQRMRrKLB7MaG7kwwx4Yr/v2EecJ50aH1vrwJBewWrml1WXXErDy44jmlfY6uKSyOUNIsIIJkAp2DrLWfSnlbT7rovXj84NtWafaJsqWvXFqqUQhbdtrK5G3eNYDsoSmQmHtAZy0tHwEtsJpcNU41sKijrFYGpIIQ7ocBg2mVGYaY0FaN2JClCVJzQ5LkFT1mJmvsPZndQq6jhE8e4DPT2BUHJiRhEjDHCWJrVolJYkPSwJhM+/K6aWblOXjIWx3MRjBe+t8QQ2t7yBl0lCRoihkBgRRZDOxpgzlbz8lS1cyY9hKwIi5GQdAJd0H4FdgNQAGvh+r2LkAYN7xjZ2lOtZJAIUd+0e1+IyOudzoKEP6CmyzD9HeMMDE1PEzirWz92LZBohBWCYvL73uuB+SW3nnzlBuiRyAiHObHchDA2CoYWFcvw0hiYBuMSMz5Qci2li7mXNF1xXgptn5fevXE9KzfbTtD81zzvzsTdetcH5zDbvQarsEuXEA7rg1uP8MjMN6OA5Oh0vhZngrfNR5ieOHowkq03RZDa4/q4OwBhKFemMNG3JQ0fizOJ6Na4zZQgMmrhDdGOzyvXV1YUYmrvniEMhzsLeUtUUfQJgWmXjQytHv7JYx6XUjLPaExXUjF7NSI8iDRUUTwyDp8ZOTwYYsVGAjAPqzuhIXynrror85OZNm0yHreC4UVWSV2TqeKsWjjz6ETnTaHFhu0yJJpTuKrVRZZ+0m3S0R5IcdsdDHggg72ILiupg6hrEtwKuO+negDfhJzvsAYp4avjjwz3APLoAOeArw8MJ/9cBVi7SWFhfmiretIz1EQa5XTyJxN3UlEnvrFonFAn/vwB1TL4zuCEczKUFbL2KnZMIcWIceoUsaMCuMzerZqg7+DmmkOrmlzKfyeduJ/AgSMjL64MbRSWUBaszC+pzWOnCAq+BqVidWmwTTACiWMxslbKgoRAhqJy8StL3xJJlmgG4qj2CpB5Akd3fs8h2iodu8OpwCtzVsn1qIej9c3H1iqWXmy1md+y86MmeS42QN2xJDS7WcbTMUhE/DMjmikq8VkECmb3sblQOCuuH1lj1DR1zq7cRP9XYGRLz4YpEE+KkMY28MgEC/iJ2GtZAAuKWuCOg3incdliw2+94uhJXpwGR73Pf53dlXO25enzhthyTs7K69yA+w5pa4z0P0em9U0ab6EHnbeNErb3wjCM72RZ6GxMEqEnzJS16E01oSiF6DGBUkW9d3V8PtsqazhWwj9+NJZImZra7BKLvmpzlT08xcGMNZfbwXqerNJc6bmq6jrquHVQwHBkIkRPQeOvgKfhZsqMDpADhcIRIN7JZYk6ipoAgio38lSLLmXMBVUwCKjqFhaPYLFbuAqCa+KPFLJwic4tlF23Z6P+ViUVRU42SNP3L2I8f6ZoGwo+Vs4TraKGvEx2y7eHaRx0nOb7m+z1AVD8zsI4xDfWipLZZhBK2h9VzxV5jih8AeHGZyFBtxOWF8dgCBuGZRdTxVbxnfauhGvtfOl3WHjVzWPPzpXgdMMNW6ESV1JKcd7s5CzvQHoAfRtk0nPoRpZcGxi+ktk+YPBpaKExuEaF6nA+/vUpIonkc1lb+CCd4BNdFoWEH8ORvGtpnP+U1vyI57v1AhGcvZE9dGtF2ro9rLPaodpsncw8TjstZWHk6t9Tq0/rDSBrSlPmSFnMCjqKFjBziiJzCO847L3vfYY9XOL0I82vPoo8b+tQAh6S9jwo8Peak8g24nk696TmDjjhIaLGVhapM01+B7HGwaQpc1JPWIoDB0yF0Ywvy6O1Xv+zExv/szH0rT1LYTw7DtVZcq2zASLJUfeHDbto0PeCd6zqpjxh5coCtc/LwAgjAv+nZY6LlCOs9eCyo3vldBWYixYDfHZ3hTb1c+5mM8+J/pJGoY7rqcYyMORiQIiDYho7GOEsX36JwJxJToz3WqrSjo2Lmq6wSEBLrBsiI3UCIe5T757Ft7E1mf/DVwzNVq0yEXCoTQhzK9sGuUJRh/rFPZ0BBiyFcZGQCEmqsbIlPW7CsjIsUrWO1w8kno73s3VH6oDtNutU5ulA8hHgnrBM6zKQ73QLPKazddar3vtQZxuhFTbT8amogG/8TEOYNtsDMtzY1y1+VLiCpQOEJR6Crjv/x2im9+kKa5lcJgWteoNRtKPYhi47y4EiTCP9uH0wd635PB8eTXYJ1if13YEGnw9AvCBkTQXpOSYDEga3XZkG9J6Pf6y2QbtmH4lxtHj0EW+8Ng/xzvx4QPybjX9GcTZ2ZAe0Q6i8VpDn1CGG2sD32woSpJahhWqsPwYCKnnaa1fsdkS17hH4bKFSJopdIEW5fzgcwgJwK2MQzLpRCualq+UnHehhi0XX7LJX6nLhCuqLyAZ+7Gx0eIwlUQ+i/1P03uwm/AIDRgt68uhAioSSFFoC5rtbBJbnvvRCyr0ZwZ0sor2DKSOq+G2JqaRZrhsQcKnqeKYuGvluczd/qpkbVYfNGu6bKUdXbKmzL55DyeUT4qvWK1stszc8+Kz2qWa/bq4evuGYwGM+XQaNm5fQ8PCUy/MnyjWCwXr25p810l43UU5eip/uJ7JsV1IPRf6S8TCdvgwOCvkKXQjY0fH+E2Fq7fsrGbsJ8C1HL/hAWE2i8VRQt7zVBTlF9pAWB/PbGNbm/J81xE1/Nw0QUq2JT2m/IPQBnWwgGBcx7a9X2qoeBkEee6/LuUVKfZsBYycSuokHaHuL7WTY5OOuMar4+MFu/PAt/gWgnnieW6GFnK2MiN4qoI3e7IyI7envJsLFbR/XxlVfGtivWdJAwjbl7HdzEjGSR6SAxZ9iN9TZlFEfn8pdnyhseqr9zCdwbjfoRDf+orMDcMtBzqqme0cJkVABdwNMUiQ1GY0fY/GLENLkgcuEUt6ovSG3xS4o2tZ21GF1GtMWhAQxg0ZM7AGTqNLxK415VE7FxB/YUHXFehmq5pokSdcnmh1h7AJNcFlfbXRdd8TRQlqmn6kAnwMajDqQu+BuvhBA81VpslnUhdmmBExtO1rYTUj/L1hiL9We0frhZcKjjGYvm6Hzc+tFrnXeWKmlzq0+tVnDcXs53sOsn8AOcbGrwU7Rs9N1HtXFaiYFED0ZznVieaxinfwCzL9y2LveG42/j8R/ygFfgjQPsv9bsE8EPgwSgksAAH4XoAN4CeMhxs62fwhggayhRh38igs/rlgMuXFtCEgZk0x1e/Z+o7maKyEbj4CoPGiZOe38m50dNbPgNmUMNoznpf1EXls/FtltOU2YhE+gaCjabeTirn849s7e9qXTm9HyDg9H9EDuLTsBGuB0VWq6iFgVYKL4EP6ZFgIgym5opwxo3aBGXH1o78ytQDzFGUsg81xm1Af/seke1jM9zmRaUSIsuarpJMvhCE4aFMFGV8QmxkhKiqpss4KIrDk7fvLE9fe3FWXIqDjD9pA4sPfHHoY5Pr1i5jLQ6irGuaQgQZbUL8uEtp4FAYBoV8hiwc+V8fXjIxk3E2Ox2IH1/XovhWaQqSaaxMjxlcq0cJv+sTSbSjFDUezF9IhAHqAlxpUURpehPvkV+ioOsVcO6a56JysZJzC1EraSuPl13sXOmGOxzzsO19DgXXefZh07kjt/K1OziqOrjm1o0qaVLE3sPWYSMcDQtDc2WoghqK1WwOHEohjfVl4srB8nAY1sIAaREkI6LywC1XbM8YEVDj6hKjwfpwI8KXY4xbq7VBCqZdGWZVNSgUggfCq4Bvr6eq70h+0WLVeo/YGmqbP39tZGcHXRzM6brvP/Dmq3h7vq/r70j+PlO6FUdvWSkHG23X8zzaIPqYr+QVNQiPqzhzwBZrw39uYK4zthsIgmV4CNtNHUt+SuKIecHpGLbwfos2vMNp0oeojkA8qtj/Kn4OPwnHv0AcZjoFhdSWSLyRq4NhIPa+juJiN5NxPxVFpfG5u8dVlcvyW6YffTQPw1dD63UM4aOwUAh9fyn/pCVF0bTDrntmDJ1PPdRvRm+R5W9nvqU+nPlVpXLmR77Pl+b2kurKDu9mGAQM8lAOZmFrao18IXCRB+UOP47U0sRSHhGSb8A9zs0+Q5Ctb1ddx3GrT1tg26BXeSZrVlvEwbWSNg5G0SDOpwEETfJDEMAkbAdwxUIGnVWqPUYT+jZdMhj6T0vNFzm9JXZynwPY4vjzQEERk7/QEmhQhjVwPJwK+wFcXDTRsCgHjgs9p5zOUWVVKBqQxyuPdDZae2mci59W0pKy8FIxpTTBdrZ2QmmyKz/c7l2CAFa/g4vYgUGowxZhqHGVqBVKw+GYFxP1lpOQD/AaodOUQJmlEpXLntGyI1kuIllNzx8TbyosynJkt5tyGyEv5ptomoOUMTIz52rJFApVHV/LCCWutna+r2Bt1dlXYVmxwOZXGNygHOQNA/ErYUN1LoXDNTyIYGtJEXP5aY/HSDzRsLWOj1YLTs4TAkkBdJfUr92z2XEyOfnEZN+bsGj47U4nCnnE6tD4/9IJTcZsuwlrWE3dYTUY4kbQc7nvT0TxROOyQj+oWsbibo7NK+X1GHvxITEiaxYUtTu1n+qdNfNaUly86bOwE06NSrUgNBX2Dhs4yBjNlrW5OAXxpycNxwdw2lEQlko2MFRN4XahMDrar7a5qqoe3vp1pnfDyDtkxjNI1D5jOdvciaVyVfMsC9GyPO1HuapvymoiFcdap3wNXAt3wBJ3D575MIByeUSdYUquXVIjxHryFHbcYBuyoeM1hKaCp1wGOE+uMsMWOz5Ldg4aIkwhh/nGAGWY1DjgzW5WTmoUPdtU/DhDx7zDHes5pNTv2rqB6JV3tR2PPHI6TsLXkKRc03TfHRhT1dJg6PmaOuo5uu65mQQhO2DI+XwyWPL9YGD7xCzbyDqOKHPZ6f3D53q2nDct/jbX3IrGDr9NnzUMY6uxRSOYcJIgpds0AY8StHlGMUFB20Q5IztF6Rhr1xsJl3YSSo5/01G8nrKDSNJlXSvDyXA2XMQBYWnEvk4wf4SJqGRW1wHsh4p3S1ny/VbnblmbRHx6m1NzLKr3m8jAmqauB4WKrjMV6DqJaSxAv2oVR1P+P/DNod43txQg5tk4kHE9vs8WYiuMe27G6glZjHW9GLnKN1boFg/07u4JgECtv0wifCtUYAoAWaMbogFByZZCeEPV+ZBbmQ44W2VjiZV/cZTjNN3cAc4e3nDbb9m9bjbj0SMva97w4Xa8axtivWD7Ybcl7HsN70Dvrc0bP9xGBwQT+B3lBR1zzCMUaQmARpuh1tHZtTxHLCxwoXfRftvej50ezFY+1w9BUWd/BuF/hgxpOYAGGRhWGoBXyQmFYcnyDuby+YxPSns++svIgkczpTOTpsqa4sMgUcMffAGqsBoSOB48DaoYIo1TyDT7CF6YfkfQ+Ww6JQEpH/TyVe1Omi61AfGD/+J8DGPHwoqbA49j6S/Rh1EL/qYnrwxOaQKAkGwAVJ5nM6T+gUlHtuVL31fJtu1SrGInh2u21IlM1oQJuNh8JeZISfRn0Gy9wGtS1CgaZHHks3kgp1c4hIT4mgs4ikTimVElwfe/Eh6UdF1KqGVzfjTntkUTx3XdYRcjh0xYDiEOIXoWiWPKquUyajmizaklcq5pmmGYrlrZ6RDizFSOpVAv+Lehvo+oLpU72fMsyu2ltXPsJ/9y4gUOkaqF3VTVMmVVlDQZD2ZXIlLNMDTNQC+z/hsgOgSAAfQ/SxL8KqiwEeZhD5wK58EhAAxroWGRWYwHRgHkcyKMY3yCGRoUBwd6IyxzEmvIEaZTsyrs0Duz02osLynJ8S0LOLWEleP5jHbvPl4Q3k5Iq1xhqWXCQ5cFYStCUm5VZBCdl1mBPer/l9F2v2e+IAjh+cfpBXskfKhQHkUFxInFrlg1h6+uWGOKElN/wZhZvXq4gotDRZaXw6sGueDk6JSRYvngYBHxu+c2RK3qH4jp8LGy6L/POFUigJdojODXengdAybEy6Ea4bDBVnbSUG9y4p/P4hGLJIJuGNdstzwXxUdkrmjf2WejhR3Hws+oXq91LDMaP2cy7p9IxU+qKpc/PsFdV0HgKp8rrYVjmevHmJDuXmiYpzKcIZqMWjDctHT8Cgs34B16Zwr28PkyH/eBYSAJDtoSVQfnXtszN1Zkbnxt02DC6F1QN+/dufaO9wLL5Ttrn5ldr8LnAWE7h8CPawsJ8Mqy9/tUsg8GBA1DG9wUqhBYmoLxxJv8jpV8jT2vMlsF+xW20zBse8sZhgAF6P+QAB6GMdgITbgeHoRPATS6MEalqQ+05GtC3f3QE6XNtBWpHf9f8JIW37EXVmvjPSCqGksPNZK5/0ZNHbizxhgKoyl/QcD5L6S1hpICPKWTyBQVp9XJmpy/K+YL6dMX+n9R+UXkKoGOEzTSMp5yqDTZpJlSL5EpqTCKmJxRgtWdrHGhku4Ce+i7GEol3PYCInL8DrR3McZaCu+fq8W4d43HMdNLMe2lPtEN93nX0ImPTxmGUaurGzaifbD3pHtAsy7uhZyLHoVsxS+BDdP+EM5Icc2rQlYLaw7mzW4rKkx6qou945feQ8J1MWzL/O+QuNy9AjY1UFyFsqxLjv2ggT2A3az6smnbmoaofriwan/2ALawtn6KUl1V8fBAu7Mrkgg+r3gsXAiXww16FJ5i1G5EEB4GnCPotanNOfTRhQBSYISj1NxonbwR3LFoH6EiHxoq6gaUJ4NOUJG1/B+d73OKLBNatlL1fWET8g0aYq3UelzW8XZd5p5bqgnUNnDcJPh+VbGtMMOQ8jUHmpZTiCQRJavbqjY+W+YHqr3Psqyo/shZfRhuWgkeRkkmmMtWmKJogUFpNkBNIGdlhuJClzmX9YmheOksImgYZCk1Ak1RWCWbQyJL+EPMSFIGNdU2KDVsVWtFUZR2oqjT6aRRRD/n01IMezO69lr0yOjnCBLzNmLRs4HGeMl1Aenq1W8ru1gsl3v9GYk+ixZZnZ8/7fnpTcVlvXfDoczxxcQQEiTzyPRETCrXCo5tO2OiMhW9d5WCzfH4n++xJClD32S4m31GFwYw1xwTy0iOFmFyhuyPG5NST2m58Y4DUJzBS7ygf8zWwDycCGcDuH6xbitP0ggyZYR4oyMQ9TvzmV7ySgJRW2pmxxCiRKa6EYQUAJX4L87Htth2whV9qIpiMkrLZJg1kl4DqXcnBhF17ja75w/jbAqkVOwIyxKyE5kSks7ZcsJ9b4CkfHOgxy7glx2YypB+KwyjxavAp3hnE26qHDwT77JEmMsm/vssQOy/1v8C9rEDRYjhBDgdYIhlA+khL5s4OdZZsob8H5NEqnFaBSbX/tZY0iRJYZTPv7o2YPg2TdPKm/xB8A2LVURFMa4JrG8EL3POKTshFMQQzeg7pmkGDA37oek4I7pkWD9nXlUV5V/uV6665vP/huVfqyuKUKXWN8JHwjCUSHg8ozwyCN5oGEZYpIvhZTNezXUfWWKWc011QtVo5GJ/udSGk0HfxRsDJ4mSblPQRvLQPTXqOoyzmmmsBCFchYaohL8sgbLWwsgJJ0ykt9KSRSH5aqiUWmueU9gu2nxKg2u0y8qzsAHeAY9mdO/DQk7USUM/EBA9PGzt0Pn9OEDTy8THImjJQLUMfvu1S0ert1ytccwLuH2g4w61VFfsjAG2YjTblvv8N5x6nR6VjaFOqUQV1dAs05B7t+oy58kPEgkqlm1bCqKqKobCVS5Lwsu4lAmSzFWur3WqyPBEVb2kq2r9tDCTCf9ui52RpNfeD4WiKZuG5TmOqSNhaGhc1sXDgz9JFQVBVB2NUSpLsmaalkplpmlDqFpNQZN3lSjVbU0QRUGzT2RUlpg/0lKYTDXNAcvZOpPu9868petWPm8ahpkHkIUnoBg/rCnYBlfC+1DFAWJAKSWY1GydoQNtp5aCKYxLekcT0pCHzRgSbsm+qbf0uoWFKCARuZvQwCBxVZFJ0lxAlHNi+0nwaA4thS6hAmYPKInNISj6QYcfN50+FvGggYOiTU4KnNPYaj4ed1VClSlSVK0/nxwIgoHJp024mPqD9YC4Px8lxB8Ym7peREyGLguSKFnhUQ96iyXuX5OSIBmcEAgRdNNUGSVoWU2pJghvGOOIiz5RRGFnliu2JpO2wpmMldliYfI0d4JIJCqrxOR8RFWBlmj8nFpQuCQRURQUwTCGUJAsOalPCLTFsiGoMs1GR2bjb0XXMQmfnp4IayMTFJ/cfS4ZuquqChaLUz4GVJKEgeIpQfxd2MBdHB6+dYnIsoCEMEJ0maOoKJZhyAQRkXxOUdVsiIQgCpamnfwaTbMEREa9fK0nCgV8P1NlWZQppyhzbokaIYRoosW5jJRTWZRllRFu25ww7WVsQraFbY0LtjwtMrZHo3UF86HmpIVP0wBcQF9YgRnY9r52w8VwBdwA9/l2R32vE74zCGJO3NVSJx0V39GJRlNr1m5u7kQ1PK5hsyas+I1J96vRcN9qkfDGHW72usBG3LZutyJBMTizz49RRBaI3vK5dhPHe9aP/go/KREiUaqQzYJCpTFVGOTV6u6goB7PbUb/MDi4bOwZvA6vqsLaknVOKbYqpp7jJp5PahAkK3+yt0uIEtWDSsXoVMkPj9v3h+PDV/cMsz+INZwPx6PxMD98bAkpBOVFLcD6UCRCdmS2a3wRlLTvnrWs+VBrtzL2/fNAXzqJgMnaves+O9zkvJ0+ev/ybV1KOUcPaO2oN16DBI4KUrZCjSXJzUXnDWpGDIxpsRbKPcyRMGT2iJSffATpq6YHqTCLHqscTIncb8xSzYAtpnA20uvWYchkWeLsH1qjnrlZZmstSZrgumDJZsgvideJW+6DQ82Ix1oPpJH6pjy1FE/tP50XsB/T+VBvucYpi3UdWV6uA8d0XDtNAWjYG4R9HH8cXAC3wNvDsFBJlz3UsuncjBwQ+e/D/kGfaapdV6r2nBIlNyxdswWuqSrtp5ldR155Zq4bBrHvHc5AHebDk3I1eleZrMdx5rMwUMlnP6RV5ew4BbfFjo7ld+4jwmeevHudaS4lpJ85jRGEpSScUQ6+S009a5EuofQyC3UKv+KtQy0LibLU4FY+DgRPJI02rhewa4OSYWllhROVaYlayOgssajkd9f4oCTLUk4xDCX3Fg7y+Sb1mgO+UstxhxWRWGgYaf8O9Y5YROQyolKhtKiqRUorCqKMLqFcJFBegi1wFtwC3dkMpaT3kloSEoJvx79hgvoORXFvJGIoxKJrrJAfEH2mfE5zrJBVbst0VlClueYuKsu0Suku7QM0EWOqR8jxd+kn2/eh4A6WliJ7uW+Zm0g2PzBUP3sBKfg4VRoFzcCj7mgeDsJN8CC8Cw4DYIkYAasZbYhii9b0DtbTIavYG1eqsF81uxP8puh0en0vuUAQ6ttg0qvW/pbpOlujwiILnO5pdja17m9XS71u620DUUrb3ufKQdnx/nVgM4nDAooH+rpykaqeGIRWvrymLalte7IP0VszgjKRwBzb7987FpYAPQECCJIE+3/ql8483vCcrBIgS3+Kf76T3nL/mf7HyX34HQCQ4dQEAvwDUYWk19wzMJHn97YHUwDsgEVSAJKs4JACpIgdlno8K9CAnsNokFC6apOwIxEE8in0e4X+S/v7r7CIRHga61MpOFEz3/NE7IwpmIotnwPxvVrUkTUPbRJZ9pEkIKJQntX+a2IgmxRQgi3KUkth/t90E3wJ5/HfJCXfFgqiIO4VU/HLkiWdJN0m/ZzONR+mP2EFdhS7iT3CfiLn5TfIr/CZ3Uv4B/jLyl0qVXerv9QEbVK7Ufurfpcxc3S3aZkt8xtW2breNu2L7e85e1xw3+H+zqt453s/9m8PBoK9wdfCx8NnB7YM/D2zkHlvdvXlx3OjuXfk7y5KxW8MhoNXDP4ouqsEpRt9DHuAALAHHwIfGlsBwuFkBqeAAChymZwBOFyKEMHMpQRkOPFSAepw2qUijMH9l0pwLnziM6UwglnYBpfCIlwLl8EBuAD2wxUQwQicA6NPZ37dPZg4cgtcDefB5dG5xDl7585ZZqfp2GXEKM61q87ZzrnY4G6lN+3ciRPpoSvhIjgvvrgRxNdSruyk642Ze0C43iNoQAOmYQrqEMNamIVpiGE1zMoRT4Lnj+AqDs66dMEcTMGscS51VJBm3YHJnQswBwA=) format("woff2")}\r
`;export{r as body,e as css};
