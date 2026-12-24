# Run after starting the built app on port 3000. Optional env CHROMIUM points to a system browser.
import os
import re
from pathlib import Path
from playwright.sync_api import sync_playwright


def init(p):
    browser = p.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    return browser.new_page(reduced_motion="reduce")


with sync_playwright() as play:
    t = init(play)
    t.set_default_timeout(4500)
    errors = []
    t.on("pageerror", lambda e: errors.append(e))

    def check(name=None):
        t.wait_for_timeout(100)
        assert not errors, errors
        assert t.evaluate("document.documentElement.scrollWidth<=innerWidth"), (
            name,
            t.url,
            t.viewport_size,
        )
        if name:
            t.wait_for_timeout(480)
            if os.getenv("SHOTS"):
                t.screenshot(path=Path(os.environ["SHOTS"]) / (name + ".png"))

    def hit(label):
        t.get_by_text(label, exact=True).first.click()

    def btn(label):
        t.get_by_role("button", name=label, exact=True).first.click()

    def nx():
        btn("下一步")
        check()

    t.goto(os.getenv("APP_URL", "http://localhost:3000/"))
    t.set_viewport_size({"width": 390, "height": 844})
    hit("开始寻香")
    check("start")
    hit("快速测试")
    check("budget")
    hit("自定义范围")
    t.get_by_placeholder("最高价（元）").fill("1300")
    nx()
    t.locator(".familyBtn").nth(2).click()
    t.locator(".familyBtn").nth(3).click()
    check("likes")
    nx()
    hit("烟熏感")
    t.locator("select").first.select_option("3")
    nx()
    t.get_by_placeholder(re.compile("输入品牌")).first.fill("Le Labo")
    t.locator(".found button").first.click()
    t.locator('input[type="checkbox"]').check()
    check("known")
    nx()
    hit("办公室")
    nx()
    hit("贴近时闻到")
    hit("轻盈")
    nx()
    hit("雨后的北欧森林")
    check("mood")
    btn("查看推荐")
    check("results")
    print(t.locator(".match h3").all_inner_texts())
    assert t.locator(".match").count() == 5
    first = t.locator(".match h3").first.inner_text()
    t.locator(".heart").first.click()
    hit("加入对比")
    hit("加入对比")
    t.locator(".dock").click()
    check("compare")
    assert t.locator(".comparison section").count() == 2
    t.go_back()
    hit("查看详情")
    check("detail")
    assert "fragrantica.com" in t.locator("a[href*=bing]").get_attribute("href")
    btn("返回")
    check()
    assert t.url.endswith("#results"), t.url
    t.locator(".match").first.scroll_into_view_if_needed()
    check("match")
    hit("反馈感受")
    hit("太浓")
    btn("根据反馈重新推荐")
    check()
    assert first not in t.locator(".match h3").all_inner_texts()
    t.reload()
    check()
    t.locator('header a[href="#saved"]').click()
    check("saved")
    assert t.locator(".card").count() == 1
    t.locator('header a[href="#history"]').click()
    check()
    assert t.locator("main .line").count() == 2
    t.set_viewport_size({"width": 1366, "height": 810})
    t.locator('header a[href="#library"]').click()
    check("library")
    t.get_by_placeholder("搜索香水、品牌或气味").fill("粉邂逅")
    assert t.locator(".card").count() == 2
    hit("寻香测试")
    hit("深度测试")
    btn("跳过此题")
    check()
    hit("挑选具体气味")
    hit("柠檬")
    nx()
    hit("柑橘果皮")
    nx()
    hit("过于甜腻")
    nx()
    btn("跳过此题")
    hit("日常通勤")
    nx()
    hit("夏天")
    nx()
    hit("适中")
    nx()
    hit("4–6小时")
    nx()
    hit("两者平衡")
    nx()
    check("style")
    hit("清冷")
    nx()
    hit("山间云雾茶园")
    nx()
    hit("干净清爽")
    nx()
    t.locator("textarea").fill("非常喜欢柠檬，不要柠檬，预算1200元以内")
    check("extra")
    btn("确认偏好")
    check()
    hit("移除排斥项")
    btn("查看推荐")
    check("resultsD")
    assert len(t.locator(".match").all()) > 0
    t.locator(".match").first.scroll_into_view_if_needed()
    check("matchD")
    t.locator('header a[href="#start"]').click()
    hit("快速测试")
    for i in range(7):
        btn("跳过此题")
    check()
    assert "试香灵感" in t.locator("main").inner_text()
    print("All browser assertions passed", errors)

    for w in (320, 375, 430, 650, 768, 900, 1024, 1280, 1920):
        t.set_viewport_size({"width": w, "height": 844})
        for page in (
            "home",
            "library",
            "perfume/rep12",
            "compare",
            "start",
            "results",
            "about",
        ):
            t.evaluate("(path)=>location.hash=path", page)
            check()
    print("Viewport sweep passed")
