(module
  (memory (export "memory") 1)
  ;; 输入分数、最高邻居分数各 n 个 f32，后接有向边（源和目标的字节偏移）。
  (func (export "propagate") (param $edge i32) (param $end i32)
    (local $to i32)
    (block $done
      (loop $next
        (br_if $done (i32.ge_u (local.get $edge) (local.get $end)))
        (local.set $to (i32.load offset=4 (local.get $edge)))
        (f32.store (local.get $to)
          (f32.max (f32.load (local.get $to)) (f32.load (i32.load (local.get $edge)))))
        (local.set $edge (i32.add (local.get $edge) (i32.const 8)))
        (br $next)))))
